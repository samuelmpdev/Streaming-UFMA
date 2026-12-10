package com.lab_prog.streaming.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

class ArmazenamentoPosterTest {

    private static final String PUBLICA = "https://proj.supabase.co/storage/v1/object/public/posters";

    private static byte[] png() {
        return new byte[] {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0};
    }

    @Test
    @DisplayName("Sobe a imagem em admin/ com o tipo certo e devolve a URL publica")
    void sobeEDevolveUrl() {
        S3Client s3 = mock(S3Client.class);
        ArmazenamentoPoster armazenamento = new ArmazenamentoPoster(s3, "https://x", "posters", PUBLICA + "/");

        String url = armazenamento.enviar(png());

        ArgumentCaptor<PutObjectRequest> pedido = ArgumentCaptor.forClass(PutObjectRequest.class);
        verify(s3).putObject(pedido.capture(), any(RequestBody.class));
        assertThat(pedido.getValue().bucket()).isEqualTo("posters");
        assertThat(pedido.getValue().key()).startsWith("admin/").endsWith(".png");
        assertThat(pedido.getValue().contentType()).isEqualTo("image/png");
        assertThat(url).isEqualTo(PUBLICA + "/" + pedido.getValue().key());
    }

    @Test
    @DisplayName("Reconhece jpeg, webp e gif pelos primeiros bytes")
    void reconheceOutrosFormatos() {
        assertThat(ArmazenamentoPoster.TipoImagem.detectar(new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0}))
                .isEqualTo(ArmazenamentoPoster.TipoImagem.JPEG);
        assertThat(ArmazenamentoPoster.TipoImagem.detectar(
                new byte[] {'R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P'}))
                .isEqualTo(ArmazenamentoPoster.TipoImagem.WEBP);
        assertThat(ArmazenamentoPoster.TipoImagem.detectar(new byte[] {'G', 'I', 'F', '8', '9', 'a'}))
                .isEqualTo(ArmazenamentoPoster.TipoImagem.GIF);
    }

    @Test
    @DisplayName("Recusa arquivo que nao e imagem, mesmo com nome de imagem")
    void recusaQueNaoEImagem() {
        S3Client s3 = mock(S3Client.class);
        ArmazenamentoPoster armazenamento = new ArmazenamentoPoster(s3, "https://x", "posters", PUBLICA);

        assertThatThrownBy(() -> armazenamento.enviar("<script>alert(1)</script>".getBytes()))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
        verify(s3, never()).putObject(any(PutObjectRequest.class), any(RequestBody.class));
    }

    @Test
    @DisplayName("Recusa imagem acima de 4 MB")
    void recusaGrande() {
        ArmazenamentoPoster armazenamento = new ArmazenamentoPoster(mock(S3Client.class), "https://x", "posters", PUBLICA);
        byte[] grande = new byte[ArmazenamentoPoster.TAMANHO_MAXIMO + 1];
        System.arraycopy(png(), 0, grande, 0, 8);

        assertThatThrownBy(() -> armazenamento.enviar(grande))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    @DisplayName("Sem as variaveis STORAGE_* responde 503 em vez de quebrar")
    void semConfiguracao() {
        ArmazenamentoPoster armazenamento = new ArmazenamentoPoster("", "", "", "", "", "");

        assertThat(armazenamento.configurado()).isFalse();
        assertThatThrownBy(() -> armazenamento.enviar(png()))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));
    }

    @Test
    @DisplayName("Deduz a URL publica do endpoint do Supabase")
    void deduzUrlPublica() {
        S3Client s3 = mock(S3Client.class);
        ArmazenamentoPoster armazenamento = new ArmazenamentoPoster(
                s3, "https://proj.storage.supabase.co/storage/v1/s3", "posters", "");

        String url = armazenamento.enviar(png());

        assertThat(url).startsWith("https://proj.supabase.co/storage/v1/object/public/posters/admin/");
    }
}
