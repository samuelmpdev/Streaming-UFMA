package com.lab_prog.streaming.services;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.BufferingClientHttpRequestFactory;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

public class AppsScriptEnvioEmail implements EnvioEmail {

    private static final Logger log = LoggerFactory.getLogger(AppsScriptEnvioEmail.class);

    private final RestClient restClient;
    private final String url;
    private final String segredo;
    private final String remetenteNome;

    public AppsScriptEnvioEmail(String url, String segredo, String remetenteNome) {
        this(RestClient.builder().requestFactory(fabricaQueSegueRedirecionamento()), url, segredo, remetenteNome);
    }

    AppsScriptEnvioEmail(RestClient.Builder builder, String url, String segredo, String remetenteNome) {
        this.restClient = builder.build();
        this.url = url.strip();
        this.segredo = segredo.strip();
        this.remetenteNome = remetenteNome.strip();
    }

    // o Apps Script responde 302 e o resultado vem no GET seguinte
    private static ClientHttpRequestFactory fabricaQueSegueRedirecionamento() {
        HttpClient cliente = HttpClient.newBuilder()
                .followRedirects(HttpClient.Redirect.NORMAL)
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        JdkClientHttpRequestFactory fabrica = new JdkClientHttpRequestFactory(cliente);
        fabrica.setReadTimeout(Duration.ofSeconds(20));
        // manda com Content-Length (sem chunked)
        return new BufferingClientHttpRequestFactory(fabrica);
    }

    @Override
    public void enviar(String paraEmail, String paraNome, String assunto, String html, String texto) {
        try {
            Map<?, ?> resposta = restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "segredo", segredo,
                            "para", paraEmail,
                            "assunto", assunto,
                            "texto", texto,
                            "html", html,
                            "nomeRemetente", remetenteNome))
                    .retrieve()
                    .body(Map.class);

            if (resposta == null || !Boolean.TRUE.equals(resposta.get("ok"))) {
                Object erro = resposta == null ? "resposta vazia" : resposta.get("erro");
                log.error("O Apps Script não enviou o e-mail para {}: {}", paraEmail, erro);
            }
        } catch (RestClientException e) {
            log.error("Falha ao chamar o Apps Script para enviar e-mail para {} (confira MAIL_RELAY_URL e se o app da web "
                    + "está com acesso \"Qualquer pessoa\"): {}", paraEmail, e.getMessage());
        }
    }
}
