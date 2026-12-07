package com.lab_prog.streaming.controllers.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.lab_prog.streaming.model.entities.Filme;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.repositories.MidiaRepository;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ContentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private MidiaRepository midiaRepository;

    @Test
    @DisplayName("POST /contents/{id}/views deve incrementar visualizações quando autenticado")
    void deveRegistrarVisualizacaoQuandoAutenticado() throws Exception {
        Filme filme = (Filme) midiaRepository.save(Filme.builder()
                .titulo("Curta da Ilha")
                .visualizacoes(0L)
                .status(StatusMidia.ATIVA)
                .build());

        mockMvc.perform(post("/contents/{id}/views", filme.getMidiaId())
                        .with(user("aluno@ufma.br")))
                .andExpect(status().isNoContent());

        Filme atualizado = (Filme) midiaRepository.findById(filme.getMidiaId()).orElseThrow();
        assertThat(atualizado.getVisualizacoes()).isEqualTo(1L);
    }

    @Test
    @DisplayName("POST /contents/{id}/views deve exigir autenticação e retornar 404 para mídia inexistente")
    void deveExigirAutenticacaoERetornar404ParaInexistente() throws Exception {
        UUID idInexistente = UUID.randomUUID();

        mockMvc.perform(post("/contents/{id}/views", idInexistente))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/contents/{id}/views", idInexistente)
                        .with(user("aluno@ufma.br")))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /contents/trending deve aplicar limite padrão e parâmetro limit")
    void deveLimitarResultadosEmAlta() throws Exception {
        for (int i = 1; i <= 12; i++) {
            midiaRepository.save(Filme.builder()
                    .titulo("Produção " + i)
                    .visualizacoes((long) i)
                    .status(StatusMidia.ATIVA)
                    .build());
        }

        mockMvc.perform(get("/contents/trending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(10))
                .andExpect(jsonPath("$[0].titulo").value("Produção 12"));

        mockMvc.perform(get("/contents/trending").param("limit", "4"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4));
    }

    @Test
    @DisplayName("GET /contents/{id}/recommendations deve recomendar por gênero e direção")
    void deveRetornarRecomendacoesPorGeneroEDirecao() throws Exception {
        Filme ref = (Filme) midiaRepository.save(Filme.builder()
                .titulo("Referência")
                .generos(List.of("Drama"))
                .fichaTecnica(Map.of("direcao", "Maria Santos"))
                .status(StatusMidia.ATIVA)
                .build());

        midiaRepository.save(Filme.builder()
                .titulo("Mesma Direção")
                .generos(List.of("Documentário"))
                .fichaTecnica(Map.of("direcao", "Maria Santos"))
                .status(StatusMidia.ATIVA)
                .build());

        midiaRepository.save(Filme.builder()
                .titulo("Mesmo Gênero")
                .generos(List.of("Drama"))
                .fichaTecnica(Map.of("direcao", "Outro"))
                .status(StatusMidia.ATIVA)
                .build());

        mockMvc.perform(get("/contents/{id}/recommendations", ref.getMidiaId()).param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].titulo").value("Mesma Direção"))
                .andExpect(jsonPath("$[1].titulo").value("Mesmo Gênero"));
    }
}
