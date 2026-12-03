package com.lab_prog.streaming.services;

import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class AppsScriptEnvioEmailTest {

    private static final String URL = "https://script.google.com/macros/s/abc/exec";

    @Test
    @DisplayName("Deve mandar ao Apps Script o segredo e os campos que o enviar-email.gs espera")
    void deveMontarARequisicao() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer servidor = MockRestServiceServer.bindTo(builder).build();

        servidor.expect(requestTo(URL))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.segredo").value("s3gredo"))
                .andExpect(jsonPath("$.para").value("ana@example.com"))
                .andExpect(jsonPath("$.assunto").value("Assunto"))
                .andExpect(jsonPath("$.texto").value("texto"))
                .andExpect(jsonPath("$.html").value("<p>html</p>"))
                .andExpect(jsonPath("$.nomeRemetente").value("Streaming UFMA"))
                .andRespond(withSuccess("{\"ok\":true}", MediaType.APPLICATION_JSON));

        new AppsScriptEnvioEmail(builder, " " + URL + " ", " s3gredo ", "Streaming UFMA")
                .enviar("ana@example.com", "Ana", "Assunto", "<p>html</p>", "texto");

        servidor.verify();
    }

    @Test
    @DisplayName("Não deve lançar exceção se o Apps Script recusar ou estiver fora do ar")
    void naoDeveQuebrarSeOAppsScriptFalhar() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer servidor = MockRestServiceServer.bindTo(builder).build();
        servidor.expect(requestTo(URL))
                .andRespond(withSuccess("{\"ok\":false,\"erro\":\"segredo inválido\"}", MediaType.APPLICATION_JSON));
        servidor.expect(requestTo(URL))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));
        servidor.expect(requestTo(URL))
                .andRespond(withSuccess("<html>Fazer login</html>", MediaType.TEXT_HTML));

        AppsScriptEnvioEmail envio = new AppsScriptEnvioEmail(builder, URL, "errado", "Streaming UFMA");
        for (int i = 0; i < 3; i++) {
            envio.enviar("ana@example.com", "Ana", "Assunto", "<p>html</p>", "texto");
        }

        servidor.verify();
    }
}
