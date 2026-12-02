package com.lab_prog.streaming.controllers.lista;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
import com.lab_prog.streaming.repositories.ItemListaRepository;
import com.lab_prog.streaming.repositories.MidiaRepository;
import com.lab_prog.streaming.repositories.UsuarioRepository;
import com.lab_prog.streaming.services.JwtService;

@SpringBootTest(properties = "jwt.secret=dGVzdGUtc2VjcmV0LWJhY2tlbmQtc3RyZWFtaW5nLXVmbWEtMTIzNDU2Nzg5MA==")
@AutoConfigureMockMvc
@Transactional
class ItemListaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private MidiaRepository midiaRepository;

    @Autowired
    private ItemListaRepository itemListaRepository;

    @Autowired
    private JwtService jwtService;

    private String bearerToken;
    private Filme filme;

    @BeforeEach
    void setup() {
        itemListaRepository.deleteAll();

        Usuario usuario = new Usuario();
        usuario.setNome("Ana");
        usuario.setEmail("ana.lista@ufma.br");
        usuario.setSenhaHash("hash");
        usuarioRepository.save(usuario);

        bearerToken = "Bearer " + jwtService.gerarAccessToken(usuario.getEmail());

        filme = Filme.builder()
                .titulo("O que a ilha conta")
                .sinopse("Sinopse")
                .dataLancamento(LocalDate.of(2026, 3, 10))
                .generos(List.of("Drama"))
                .duracaoSegundos(3600)
                .status(StatusMidia.ATIVA)
                .build();
        filme = (Filme) midiaRepository.save(filme);
    }

    @Test
    @DisplayName("Deve exigir autenticação nos endpoints de listas")
    void deveExigirAutenticacao() throws Exception {
        mockMvc.perform(get("/listas"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Deve adicionar, listar, consultar status e remover item da lista via HTTP")
    void deveGerenciarMinhaListaEFavoritos() throws Exception {
        mockMvc.perform(post("/listas")
                        .header("Authorization", bearerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"midiaId":"%s","tipo":"MINHA_LISTA"}
                                """.formatted(filme.getMidiaId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.midiaId").value(filme.getMidiaId().toString()))
                .andExpect(jsonPath("$.tipo").value("MINHA_LISTA"))
                .andExpect(jsonPath("$.midia.titulo").value("O que a ilha conta"));

        mockMvc.perform(post("/listas")
                        .header("Authorization", bearerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"midiaId":"%s","tipo":"FAVORITOS"}
                                """.formatted(filme.getMidiaId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tipo").value("FAVORITOS"));

        mockMvc.perform(get("/listas")
                        .param("tipo", "MINHA_LISTA")
                        .header("Authorization", bearerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].tipo").value("MINHA_LISTA"));

        mockMvc.perform(get("/listas/status/{midiaId}", filme.getMidiaId())
                        .header("Authorization", bearerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.naMinhaLista").value(true))
                .andExpect(jsonPath("$.nosFavoritos").value(true));

        mockMvc.perform(delete("/listas/{tipo}/{midiaId}", "MINHA_LISTA", filme.getMidiaId())
                        .header("Authorization", bearerToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/listas/status/{midiaId}", filme.getMidiaId())
                        .header("Authorization", bearerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.naMinhaLista").value(false))
                .andExpect(jsonPath("$.nosFavoritos").value(true));
    }
}
