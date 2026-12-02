package com.lab_prog.streaming.controllers.avaliacao;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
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
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.model.entities.Usuario;
import com.lab_prog.streaming.repositories.AvaliacaoRepository;
import com.lab_prog.streaming.repositories.MidiaRepository;
import com.lab_prog.streaming.repositories.UsuarioRepository;
import com.lab_prog.streaming.services.JwtService;

@SpringBootTest(properties = "jwt.secret=dGVzdGUtc2VjcmV0LWJhY2tlbmQtc3RyZWFtaW5nLXVmbWEtMTIzNDU2Nzg5MA==")
@AutoConfigureMockMvc
@Transactional
class AvaliacaoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private MidiaRepository midiaRepository;

    @Autowired
    private AvaliacaoRepository avaliacaoRepository;

    @Autowired
    private JwtService jwtService;

    private String bearerToken;
    private Filme filme;

    @BeforeEach
    void setup() {
        avaliacaoRepository.deleteAll();

        Usuario usuario = new Usuario();
        usuario.setNome("Carlos");
        usuario.setEmail("carlos.av@ufma.br");
        usuario.setSenhaHash("hash");
        usuarioRepository.save(usuario);

        bearerToken = "Bearer " + jwtService.gerarAccessToken(usuario.getEmail());

        filme = Filme.builder()
                .titulo("Onde o vento desenha")
                .sinopse("Sinopse")
                .dataLancamento(LocalDate.of(2025, 8, 1))
                .generos(List.of("Aventura"))
                .duracaoSegundos(4200)
                .status(StatusMidia.ATIVA)
                .build();
        filme = (Filme) midiaRepository.save(filme);
    }

    @Test
    @DisplayName("Deve permitir consulta pública do resumo e exigir autenticação para avaliar")
    void devePermitirConsultaPublicaEExigirAuthParaAvaliar() throws Exception {
        mockMvc.perform(get("/avaliacoes/midia/{midiaId}", filme.getMidiaId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.media").value(0.0))
                .andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.minhaNota").isEmpty());

        mockMvc.perform(put("/avaliacoes/midia/{midiaId}", filme.getMidiaId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nota":5}
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Deve avaliar com estrelas, validar limites e remover avaliação")
    void deveAvaliarValidarERemover() throws Exception {
        mockMvc.perform(put("/avaliacoes/midia/{midiaId}", filme.getMidiaId())
                        .header("Authorization", bearerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nota":4}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nota").value(4))
                .andExpect(jsonPath("$.mediaGeral").value(4.0))
                .andExpect(jsonPath("$.totalAvaliacoes").value(1));

        mockMvc.perform(get("/avaliacoes/midia/{midiaId}", filme.getMidiaId())
                        .header("Authorization", bearerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.media").value(4.0))
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.minhaNota").value(4));

        mockMvc.perform(get("/avaliacoes/minhas")
                        .header("Authorization", bearerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].nota").value(4));

        mockMvc.perform(put("/avaliacoes/midia/{midiaId}", filme.getMidiaId())
                        .header("Authorization", bearerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nota":6}
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/avaliacoes/midia/{midiaId}", filme.getMidiaId())
                        .header("Authorization", bearerToken))
                .andExpect(status().isNoContent());
    }
}
