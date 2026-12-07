package com.lab_prog.streaming.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

import com.lab_prog.streaming.dtos.midia.MidiaResponse;
import com.lab_prog.streaming.model.entities.Filme;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.repositories.MidiaRepository;

@DataJpaTest
@Import(MidiaService.class)
class MidiaServiceTest {

    @Autowired
    private MidiaService midiaService;

    @Autowired
    private MidiaRepository midiaRepository;

    @Test
    @DisplayName("Deve listar somente mídias ativas")
    void deveListarSomenteMidiasAtivas() {
        Filme ativa = Filme.builder().titulo("Filme ativo").status(StatusMidia.ATIVA).build();
        Filme inativa = Filme.builder().titulo("Filme inativo").status(StatusMidia.INATIVA).build();
        midiaRepository.save(ativa);
        midiaRepository.save(inativa);

        List<MidiaResponse> response = midiaService.listar();

        assertThat(response).extracting(MidiaResponse::titulo).containsExactly("Filme ativo");
    }

    @Test
    @DisplayName("Não deve retornar mídia inativa por ID")
    void naoDeveRetornarMidiaInativaPorId() {
        Filme filme = Filme.builder().status(StatusMidia.INATIVA).build();
        Filme salvo = (Filme) midiaRepository.save(filme);

        assertThatThrownBy(() -> midiaService.buscarPorId(salvo.getMidiaId()))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Mídia não encontrada");
    }

    @Test
    @DisplayName("Deve buscar mídia ativa pelo título")
    void deveBuscarMidiaAtivaPeloTitulo() {
        Filme filme = Filme.builder().titulo("Matrix").status(StatusMidia.ATIVA).build();
        midiaRepository.save(filme);

        List<MidiaResponse> response = midiaService.buscarPorTitulo("mat");

        assertThat(response).extracting(MidiaResponse::titulo).containsExactly("Matrix");
    }

    @Test
    @DisplayName("Deve incrementar visualizações de mídia ativa")
    void deveIncrementarVisualizacoesDeMidiaAtiva() {
        Filme filme = Filme.builder()
                .titulo("Ilha")
                .visualizacoes(2L)
                .status(StatusMidia.ATIVA)
                .build();
        Filme salvo = (Filme) midiaRepository.save(filme);

        midiaService.registrarVisualizacao(salvo.getMidiaId());

        assertThat(midiaService.buscarPorId(salvo.getMidiaId()).visualizacoes()).isEqualTo(3L);
    }

    @Test
    @DisplayName("Não deve incrementar visualizações de mídia inativa ou inexistente")
    void naoDeveIncrementarVisualizacoesDeMidiaInativaOuInexistente() {
        Filme inativa = Filme.builder().titulo("Inativa").status(StatusMidia.INATIVA).build();
        Filme salva = (Filme) midiaRepository.save(inativa);

        assertThatThrownBy(() -> midiaService.registrarVisualizacao(salva.getMidiaId()))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Mídia não encontrada");

        assertThatThrownBy(() -> midiaService.registrarVisualizacao(UUID.randomUUID()))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Mídia não encontrada");
    }

    @Test
    @DisplayName("Deve limitar e ordenar mídias em alta por visualizações")
    void deveLimitarEOrdenarEmAltaPorVisualizacoes() {
        for (int i = 1; i <= 12; i++) {
            midiaRepository.save(Filme.builder()
                    .titulo("Filme " + i)
                    .visualizacoes(i * 10L)
                    .status(StatusMidia.ATIVA)
                    .build());
        }
        midiaRepository.save(Filme.builder()
                .titulo("Inativo Campeão")
                .visualizacoes(9999L)
                .status(StatusMidia.INATIVA)
                .build());

        List<MidiaResponse> padrao = midiaService.listarEmAlta();
        List<MidiaResponse> top3 = midiaService.listarEmAlta(3);

        assertThat(padrao).hasSize(10);
        assertThat(padrao.get(0).titulo()).isEqualTo("Filme 12");
        assertThat(top3).extracting(MidiaResponse::titulo)
                .containsExactly("Filme 12", "Filme 11", "Filme 10");
    }

    @Test
    @DisplayName("Deve recomendar conteúdos priorizando direção e gêneros em comum")
    void deveRecomendarPorGeneroEDirecao() {
        Filme referencia = (Filme) midiaRepository.save(Filme.builder()
                .titulo("Referência")
                .generos(List.of("Drama", "Documentário"))
                .fichaTecnica(Map.of("direcao", "Ana Silva, Beto Costa"))
                .status(StatusMidia.ATIVA)
                .build());

        // Mesma direção + mesmo gênero (3 + 1 = 4)
        midiaRepository.save(Filme.builder()
                .titulo("Mesma Direção e Gênero")
                .generos(List.of("drama"))
                .fichaTecnica(Map.of("direcao", "ana silva"))
                .dataLancamento(LocalDate.of(2024, 1, 1))
                .status(StatusMidia.ATIVA)
                .build());

        // Mesma direção, gênero diferente (3)
        midiaRepository.save(Filme.builder()
                .titulo("Mesma Direção")
                .generos(List.of("Animação"))
                .fichaTecnica(Map.of("direcao", "Beto Costa e Clara Lima"))
                .dataLancamento(LocalDate.of(2025, 1, 1))
                .status(StatusMidia.ATIVA)
                .build());

        // Dois gêneros em comum, direção diferente (2)
        midiaRepository.save(Filme.builder()
                .titulo("Dois Gêneros")
                .generos(List.of("Documentario", "Drama"))
                .fichaTecnica(Map.of("direcao", "Outro Diretor"))
                .status(StatusMidia.ATIVA)
                .build());

        // Um gênero em comum, mais visualizações (1)
        midiaRepository.save(Filme.builder()
                .titulo("Um Gênero Popular")
                .generos(List.of("Drama"))
                .visualizacoes(50L)
                .status(StatusMidia.ATIVA)
                .build());

        // Sem correspondência (0 -> excluído)
        midiaRepository.save(Filme.builder()
                .titulo("Sem Relação")
                .generos(List.of("Terror"))
                .fichaTecnica(Map.of("direcao", "Desconhecido"))
                .status(StatusMidia.ATIVA)
                .build());

        // Inativo com mesma direção (excluído)
        midiaRepository.save(Filme.builder()
                .titulo("Inativo Mesma Direção")
                .generos(List.of("Drama"))
                .fichaTecnica(Map.of("direcao", "Ana Silva"))
                .status(StatusMidia.INATIVA)
                .build());

        List<MidiaResponse> recomendacoes = midiaService.recomendar(referencia.getMidiaId(), 10);

        assertThat(recomendacoes).extracting(MidiaResponse::titulo)
                .containsExactly(
                        "Mesma Direção e Gênero",
                        "Mesma Direção",
                        "Dois Gêneros",
                        "Um Gênero Popular"
                );
    }

    @Test
    @DisplayName("Deve respeitar limite nas recomendações e retornar vazio quando sem gênero nem direção")
    void deveRespeitarLimiteERetornarVazioSemCriterios() {
        Filme semCriterios = (Filme) midiaRepository.save(Filme.builder()
                .titulo("Sem Metadados")
                .generos(List.of())
                .fichaTecnica(Map.of("direcao", "N/A"))
                .status(StatusMidia.ATIVA)
                .build());

        midiaRepository.save(Filme.builder()
                .titulo("Outro")
                .generos(List.of("Drama"))
                .fichaTecnica(Map.of("direcao", "N/A"))
                .status(StatusMidia.ATIVA)
                .build());

        assertThat(midiaService.recomendar(semCriterios.getMidiaId(), 5)).isEmpty();
    }
}
