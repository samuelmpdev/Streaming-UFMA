package com.lab_prog.streaming.controllers.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.lab_prog.streaming.model.entities.Filme;
import com.lab_prog.streaming.model.entities.Midia;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.repositories.MidiaRepository;
import com.lab_prog.streaming.services.JwtService;

@SpringBootTest(properties = "jwt.secret=dGVzdGUtc2VjcmV0LWJhY2tlbmQtc3RyZWFtaW5nLXVmbWEtMTIzNDU2Nzg5MA==")
@AutoConfigureMockMvc
@Transactional
class AdminMidiaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private MidiaRepository midiaRepository;

    @Autowired
    private JwtService jwtService;

    private String tokenAdmin;
    private String tokenUsuario;
    private Filme filme;

    @BeforeEach
    void setup() {
        tokenAdmin = "Bearer " + jwtService.gerarAccessToken("admin@ufma.br", "ADMIN");
        tokenUsuario = "Bearer " + jwtService.gerarAccessToken("user@ufma.br");

        filme = (Filme) midiaRepository.save(Filme.builder()
                .titulo("Filme de teste")
                .generos(List.of("Drama"))
                .duracaoSegundos(600)
                .status(StatusMidia.ATIVA)
                .build());
    }

    @Test
    @DisplayName("Deve barrar quem nao e admin e quem nao esta logado")
    void deveBarrarNaoAdmin() throws Exception {
        mockMvc.perform(get("/admin/contents")).andExpect(status().isForbidden());
        mockMvc.perform(get("/admin/contents").header("Authorization", tokenUsuario))
                .andExpect(status().isForbidden());
        mockMvc.perform(patch("/admin/contents/{id}/status", filme.getMidiaId())
                        .header("Authorization", tokenUsuario)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ativa\":false}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Envio de poster so para admin")
    void posterSoParaAdmin() throws Exception {
        var arquivo = new org.springframework.mock.web.MockMultipartFile("arquivo", "p.png", "image/png", new byte[] {1});
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart("/admin/posters").file(arquivo))
                .andExpect(status().isForbidden());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart("/admin/posters").file(arquivo)
                        .header("Authorization", tokenUsuario))
                .andExpect(status().isForbidden());
        // admin sem STORAGE_* configurado: 503 com mensagem, nao 500
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart("/admin/posters").file(arquivo)
                        .header("Authorization", tokenAdmin))
                .andExpect(status().isServiceUnavailable());
    }

    @Test
    @DisplayName("Admin lista tambem as inativas")
    void adminListaInativas() throws Exception {
        filme.setStatus(StatusMidia.INATIVA);
        midiaRepository.save(filme);

        mockMvc.perform(get("/admin/contents").header("Authorization", tokenAdmin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.titulo=='Filme de teste')].status").value("INATIVA"));
    }

    @Test
    @DisplayName("Desativar marca o flag do admin e some do catalogo publico")
    void desativarMarcaFlag() throws Exception {
        mockMvc.perform(patch("/admin/contents/{id}/status", filme.getMidiaId())
                        .header("Authorization", tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ativa\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INATIVA"))
                .andExpect(jsonPath("$.desativadaPeloAdmin").value(true));

        mockMvc.perform(get("/contents/{id}", filme.getMidiaId())).andExpect(status().isNotFound());

        mockMvc.perform(patch("/admin/contents/{id}/status", filme.getMidiaId())
                        .header("Authorization", tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ativa\":true}"))
                .andExpect(jsonPath("$.status").value("ATIVA"))
                .andExpect(jsonPath("$.desativadaPeloAdmin").value(false));
    }

    @Test
    @DisplayName("Destaque entra e sai de /contents/featured")
    void alternaDestaque() throws Exception {
        mockMvc.perform(patch("/admin/contents/{id}/destaque", filme.getMidiaId())
                        .header("Authorization", tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"destaque\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.destaque").value(true));

        mockMvc.perform(get("/contents/featured"))
                .andExpect(jsonPath("$[?(@.titulo=='Filme de teste')]").isNotEmpty());
    }

    @Test
    @DisplayName("Cria filme normalizando o link do EduPlay")
    void criaFilmeComLinkNormalizado() throws Exception {
        mockMvc.perform(post("/admin/contents")
                        .header("Authorization", tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"titulo":"Novo","urlVideo":"https://eduplay.rnp.br/portal/video/266856",
                                 "urlPoster":"https://exemplo.com/p.jpg","generos":["Drama"," Drama ",""],
                                 "duracaoSegundos":900,"destaque":true}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.urlVideo").value("https://eduplay.rnp.br/app/video/embed/266856"))
                .andExpect(jsonPath("$.generos.length()").value(1))
                .andExpect(jsonPath("$.destaque").value(true))
                .andExpect(jsonPath("$.origem").doesNotExist());
    }

    @Test
    @DisplayName("Aceita o link do player da UFMA e recusa link com nome")
    void validaLinkDoVideo() throws Exception {
        mockMvc.perform(post("/admin/contents")
                        .header("Authorization", tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"A\",\"urlVideo\":\"https://dados-guarnice.ufma.br/public/player?videoId=198779&cinemateca=true\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.urlVideo").value("https://eduplay.rnp.br/app/video/embed/198779"));

        mockMvc.perform(post("/admin/contents")
                        .header("Authorization", tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"B\",\"urlVideo\":\"https://eduplay.rnp.br/app/video/meu-filme\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/admin/contents")
                        .header("Authorization", tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"C\",\"urlVideo\":\"nao e url\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Edita o filme sem perder o que nao foi mexido")
    void editaFilme() throws Exception {
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .put("/admin/contents/{id}", filme.getMidiaId())
                        .header("Authorization", tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Titulo novo\",\"urlVideo\":\"https://eduplay.rnp.br/app/video/embed/1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Titulo novo"));

        Midia salvo = midiaRepository.findById(filme.getMidiaId()).orElseThrow();
        assertThat(salvo.getTitulo()).isEqualTo("Titulo novo");
        assertThat(salvo.getStatus()).isEqualTo(StatusMidia.ATIVA);
    }
}
