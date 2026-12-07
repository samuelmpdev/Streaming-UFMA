package com.lab_prog.streaming.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoRequest;
import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoResponse;
import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoUsuarioResponse;
import com.lab_prog.streaming.dtos.avaliacao.ResumoAvaliacaoResponse;
import com.lab_prog.streaming.model.entities.Filme;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.model.entities.Usuario;
import com.lab_prog.streaming.repositories.AvaliacaoRepository;
import com.lab_prog.streaming.repositories.MidiaRepository;
import com.lab_prog.streaming.repositories.UsuarioRepository;

@DataJpaTest
@Import(AvaliacaoService.class)
class AvaliacaoServiceTest {

    @Autowired
    private AvaliacaoService avaliacaoService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private MidiaRepository midiaRepository;

    @Autowired
    private AvaliacaoRepository avaliacaoRepository;

    @Test
    @DisplayName("Deve criar e atualizar avaliação com cálculo correto de média e total")
    void deveCriarEAtualizarAvaliacao() {
        Usuario ana = criarUsuario("ana@ufma.br");
        Usuario bruno = criarUsuario("bruno@ufma.br");
        Filme filme = criarFilme("O tambor e a noite", StatusMidia.ATIVA);

        AvaliacaoResponse primeira = avaliacaoService.avaliar(
                ana.getEmail(), filme.getMidiaId(), new AvaliacaoRequest(4));
        assertThat(primeira.nota()).isEqualTo(4);
        assertThat(primeira.mediaGeral()).isEqualTo(4.0);
        assertThat(primeira.totalAvaliacoes()).isEqualTo(1);

        AvaliacaoResponse segunda = avaliacaoService.avaliar(
                bruno.getEmail(), filme.getMidiaId(), new AvaliacaoRequest(5));
        assertThat(segunda.mediaGeral()).isEqualTo(4.5);
        assertThat(segunda.totalAvaliacoes()).isEqualTo(2);

        AvaliacaoResponse atualizada = avaliacaoService.avaliar(
                ana.getEmail(), filme.getMidiaId(), new AvaliacaoRequest(3));
        assertThat(atualizada.nota()).isEqualTo(3);
        assertThat(atualizada.mediaGeral()).isEqualTo(4.0);
        assertThat(atualizada.totalAvaliacoes()).isEqualTo(2);
        assertThat(avaliacaoRepository.count()).isEqualTo(2);
    }

    @Test
    @DisplayName("Deve retornar resumo público e com nota do usuário autenticado")
    void deveBuscarResumoPublicoEAutenticado() {
        Usuario usuario = criarUsuario("carla@ufma.br");
        Filme filme = criarFilme("Vozes do campus", StatusMidia.ATIVA);

        ResumoAvaliacaoResponse semAvaliacoes = avaliacaoService.buscarResumo(
                filme.getMidiaId(), null);
        assertThat(semAvaliacoes.media()).isEqualTo(0.0);
        assertThat(semAvaliacoes.total()).isZero();
        assertThat(semAvaliacoes.minhaNota()).isNull();

        avaliacaoService.avaliar(usuario.getEmail(), filme.getMidiaId(), new AvaliacaoRequest(5));

        ResumoAvaliacaoResponse anonimo = avaliacaoService.buscarResumo(
                filme.getMidiaId(), null);
        assertThat(anonimo.media()).isEqualTo(5.0);
        assertThat(anonimo.total()).isEqualTo(1);
        assertThat(anonimo.minhaNota()).isNull();

        ResumoAvaliacaoResponse autenticado = avaliacaoService.buscarResumo(
                filme.getMidiaId(), usuario.getEmail());
        assertThat(autenticado.minhaNota()).isEqualTo(5);
    }

    @Test
    @DisplayName("Deve listar avaliações do usuário apenas para mídias ativas")
    void deveListarAvaliacoesDoUsuario() {
        Usuario usuario = criarUsuario("diego@ufma.br");
        Filme filme1 = criarFilme("Filme 1", StatusMidia.ATIVA);
        Filme filme2 = criarFilme("Filme 2", StatusMidia.ATIVA);

        avaliacaoService.avaliar(usuario.getEmail(), filme1.getMidiaId(), new AvaliacaoRequest(5));
        avaliacaoService.avaliar(usuario.getEmail(), filme2.getMidiaId(), new AvaliacaoRequest(3));

        filme2.setStatus(StatusMidia.INATIVA);
        midiaRepository.save(filme2);

        List<AvaliacaoUsuarioResponse> minhas = avaliacaoService.listarPorUsuario(usuario.getEmail());

        assertThat(minhas).hasSize(1);
        assertThat(minhas.get(0).midia().titulo()).isEqualTo("Filme 1");
        assertThat(minhas.get(0).nota()).isEqualTo(5);
    }

    @Test
    @DisplayName("Deve rejeitar notas fora do intervalo de 1 a 5 estrelas")
    void deveRejeitarNotasInvalidas() {
        Usuario usuario = criarUsuario("elena@ufma.br");
        Filme filme = criarFilme("Filme", StatusMidia.ATIVA);

        assertThatThrownBy(() -> avaliacaoService.avaliar(
                usuario.getEmail(), filme.getMidiaId(), new AvaliacaoRequest(0)))
                .isInstanceOfSatisfying(ResponseStatusException.class, ex ->
                        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));

        assertThatThrownBy(() -> avaliacaoService.avaliar(
                usuario.getEmail(), filme.getMidiaId(), new AvaliacaoRequest(6)))
                .isInstanceOfSatisfying(ResponseStatusException.class, ex ->
                        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    @DisplayName("Deve remover avaliação existente e rejeitar remoção inexistente")
    void deveRemoverAvaliacao() {
        Usuario usuario = criarUsuario("fabio@ufma.br");
        Filme filme = criarFilme("Filme", StatusMidia.ATIVA);

        avaliacaoService.avaliar(usuario.getEmail(), filme.getMidiaId(), new AvaliacaoRequest(4));
        avaliacaoService.remover(usuario.getEmail(), filme.getMidiaId());

        assertThat(avaliacaoRepository.count()).isZero();

        assertThatThrownBy(() -> avaliacaoService.remover(usuario.getEmail(), filme.getMidiaId()))
                .isInstanceOfSatisfying(ResponseStatusException.class, ex ->
                        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    @DisplayName("Deve retornar 404 para mídia inexistente")
    void deveRetornar404ParaMidiaInexistente() {
        Usuario usuario = criarUsuario("gabi@ufma.br");

        assertThatThrownBy(() -> avaliacaoService.avaliar(
                usuario.getEmail(), UUID.randomUUID(), new AvaliacaoRequest(5)))
                .isInstanceOfSatisfying(ResponseStatusException.class, ex ->
                        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    private Usuario criarUsuario(String email) {
        Usuario usuario = new Usuario();
        usuario.setNome("Usuário Teste");
        usuario.setEmail(email);
        usuario.setSenhaHash("hash");
        return usuarioRepository.save(usuario);
    }

    private Filme criarFilme(String titulo, StatusMidia status) {
        Filme filme = Filme.builder()
                .titulo(titulo)
                .sinopse("Sinopse")
                .dataLancamento(LocalDate.of(2025, 1, 1))
                .generos(List.of("Drama"))
                .duracaoSegundos(3600)
                .status(status)
                .build();
        return (Filme) midiaRepository.save(filme);
    }
}
