package com.lab_prog.streaming.services;

import java.net.URI;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.checksums.RequestChecksumCalculation;
import software.amazon.awssdk.core.checksums.ResponseChecksumValidation;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

// usa as mesmas variaveis STORAGE_* do crawler
@Service
public class ArmazenamentoPoster {

    static final int TAMANHO_MAXIMO = 4 * 1024 * 1024;

    private final String endpoint;
    private final String regiao;
    private final String chaveAcesso;
    private final String chaveSecreta;
    private final String bucket;
    private final String urlPublica;
    private S3Client cliente;

    @Autowired
    public ArmazenamentoPoster(
            @Value("${STORAGE_S3_ENDPOINT:}") String endpoint,
            @Value("${STORAGE_S3_REGION:}") String regiao,
            @Value("${STORAGE_S3_ACCESS_KEY:}") String chaveAcesso,
            @Value("${STORAGE_S3_SECRET_KEY:}") String chaveSecreta,
            @Value("${STORAGE_BUCKET:}") String bucket,
            @Value("${STORAGE_PUBLIC_URL:}") String urlPublica) {
        this.endpoint = endpoint.strip();
        this.regiao = regiao.strip();
        this.chaveAcesso = chaveAcesso.strip();
        this.chaveSecreta = chaveSecreta;
        this.bucket = bucket.strip();
        this.urlPublica = urlPublica.strip();
    }

    // para os testes entrarem com um cliente falso
    ArmazenamentoPoster(S3Client cliente, String endpoint, String bucket, String urlPublica) {
        this(endpoint, "x", "x", "x", bucket, urlPublica);
        this.cliente = cliente;
    }

    public boolean configurado() {
        return cliente != null
                || (!endpoint.isEmpty() && !regiao.isEmpty() && !chaveAcesso.isEmpty()
                        && !chaveSecreta.isEmpty() && !bucket.isEmpty());
    }

    public String enviar(byte[] conteudo) {
        if (!configurado()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "O envio de imagem não está configurado no servidor (variáveis STORAGE_*)");
        }
        if (conteudo == null || conteudo.length == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie uma imagem");
        }
        if (conteudo.length > TAMANHO_MAXIMO) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A imagem deve ter no máximo 4 MB");
        }

        TipoImagem tipo = TipoImagem.detectar(conteudo);
        if (tipo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use uma imagem JPG, PNG, WebP ou GIF");
        }

        String chave = "admin/" + UUID.randomUUID() + tipo.extensao;
        try {
            cliente().putObject(PutObjectRequest.builder()
                            .bucket(bucket)
                            .key(chave)
                            .contentType(tipo.mime)
                            .cacheControl("public, max-age=31536000, immutable")
                            .build(),
                    RequestBody.fromBytes(conteudo));
        } catch (SdkException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível enviar a imagem para o armazenamento");
        }
        return urlPublicaBase() + "/" + chave;
    }

    private synchronized S3Client cliente() {
        if (cliente == null) {
            cliente = S3Client.builder()
                    .endpointOverride(URI.create(endpoint))
                    .region(Region.of(regiao))
                    .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create(chaveAcesso, chaveSecreta)))
                    .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build())
                    // o Supabase nao aceita o checksum extra que o SDK novo manda por padrao
                    .requestChecksumCalculation(RequestChecksumCalculation.WHEN_REQUIRED)
                    .responseChecksumValidation(ResponseChecksumValidation.WHEN_REQUIRED)
                    .build();
        }
        return cliente;
    }

    // No Supabase o endpoint S3 e https://<projeto>.storage.supabase.co/storage/v1/s3
    // e os arquivos publicos ficam em https://<projeto>.supabase.co/storage/v1/object/public/<bucket>
    private String urlPublicaBase() {
        if (!urlPublica.isEmpty()) {
            return urlPublica.replaceAll("/+$", "");
        }
        String host = URI.create(endpoint).getHost();
        if (host == null || !host.endsWith(".supabase.co")) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Defina STORAGE_PUBLIC_URL: não deu para deduzir o endereço público do bucket");
        }
        String projeto = host.substring(0, host.indexOf('.'));
        return "https://" + projeto + ".supabase.co/storage/v1/object/public/" + bucket;
    }

    // Confere os primeiros bytes em vez de confiar no Content-Type que o navegador mandou
    enum TipoImagem {
        JPEG("image/jpeg", ".jpg"),
        PNG("image/png", ".png"),
        WEBP("image/webp", ".webp"),
        GIF("image/gif", ".gif");

        final String mime;
        final String extensao;

        TipoImagem(String mime, String extensao) {
            this.mime = mime;
            this.extensao = extensao;
        }

        static TipoImagem detectar(byte[] b) {
            if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
                return JPEG;
            }
            if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
                    && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) {
                return PNG;
            }
            if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                    && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
                return WEBP;
            }
            if (b.length >= 6 && b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8'
                    && (b[4] == '7' || b[4] == '9') && b[5] == 'a') {
                return GIF;
            }
            return null;
        }
    }
}
