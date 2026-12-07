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

import com.lab_prog.streaming.dtos.lista.ItemListaRequest;
import com.lab_prog.streaming.dtos.lista.ItemListaResponse;
import com.lab_prog.streaming.dtos.lista.StatusListaResponse;
import com.lab_prog.streaming.model.entities.Filme;
import com.lab_prog.streaming.model.entities.Serie;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.model.entities.TipoLista;
import com.lab_prog.streaming.model.entities.Usuario;
import com.lab_prog.streaming.repositories.ItemListaRepository;
import com.lab_prog.streaming.repositories.MidiaRepository;
import com.lab_prog.streaming.repositories.UsuarioRepository;

@DataJpaTest
@Import(ItemListaService.class)
class ItemListaServiceTest {

    @Autowired
    private ItemListaService itemListaService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private MidiaRepository midiaRepository;

    @Autowired
    private ItemListaRepository itemListaRepository;

    @Test
    @DisplayName("Deve adicionar mídia em Minha Lista e Favoritos de forma independente")
    void deveAdicionarEmMinhaListaEFavoritos() {
        Usuario usuario = criarUsuario("ana@ufma.br");
        Filme filme = criarFilme("O que a ilha conta", StatusMidia.ATIVA);

        ItemListaResponse naLista = itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(filme.getMidiaId(), TipoLista.MINHA_LISTA));
        ItemListaResponse nosFavoritos = itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(filme.getMidiaId(), TipoLista.FAVORITOS));

        assertThat(naLista.midiaId()).isEqualTo(filme.getMidiaId());
        assertThat(naLista.tipo()).isEqualTo(TipoLista.MINHA_LISTA);
        assertThat(naLista.midia().titulo()).isEqualTo("O que a ilha conta");
        assertThat(nosFavoritos.tipo()).isEqualTo(TipoLista.FAVORITOS);
        assertThat(itemListaRepository.count()).isEqualTo(2);
    }

    @Test
    @DisplayName("Deve ser idempotente ao adicionar item já existente na mesma lista")
    void deveSerIdempotenteAoAdicionarMesmoItem() {
        Usuario usuario = criarUsuario("bruno@ufma.br");
        Filme filme = criarFilme("Memórias em azulejo", StatusMidia.ATIVA);

        ItemListaResponse primeiro = itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(filme.getMidiaId(), TipoLista.MINHA_LISTA));
        ItemListaResponse segundo = itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(filme.getMidiaId(), TipoLista.MINHA_LISTA));

        assertThat(segundo.adicionadoEm()).isEqualTo(primeiro.adicionadoEm());
        assertThat(itemListaRepository.count()).isEqualTo(1);
    }

    @Test
    @DisplayName("Deve listar itens filtrando por tipo e ignorar mídias inativas")
    void deveListarFiltrandoPorTipoEIgnorandoInativas() {
        Usuario usuario = criarUsuario("carla@ufma.br");
        Filme ativo = criarFilme("Filme Ativo", StatusMidia.ATIVA);
        Serie serieAtiva = criarSerie("Série Ativa", StatusMidia.ATIVA);
        Filme inativo = criarFilme("Filme Inativo", StatusMidia.INATIVA);

        itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(ativo.getMidiaId(), TipoLista.MINHA_LISTA));
        itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(serieAtiva.getMidiaId(), TipoLista.FAVORITOS));

        inativo.setStatus(StatusMidia.ATIVA);
        midiaRepository.save(inativo);
        itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(inativo.getMidiaId(), TipoLista.MINHA_LISTA));
        inativo.setStatus(StatusMidia.INATIVA);
        midiaRepository.save(inativo);

        List<ItemListaResponse> minhaLista = itemListaService.listar(
                usuario.getEmail(), TipoLista.MINHA_LISTA);
        List<ItemListaResponse> todos = itemListaService.listar(usuario.getEmail(), null);

        assertThat(minhaLista).extracting(i -> i.midia().titulo()).containsExactly("Filme Ativo");
        assertThat(todos).hasSize(2);
    }

    @Test
    @DisplayName("Deve consultar status da mídia nas listas do usuário")
    void deveConsultarStatusDaMidia() {
        Usuario usuario = criarUsuario("diego@ufma.br");
        Filme filme = criarFilme("Entre duas marés", StatusMidia.ATIVA);

        itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(filme.getMidiaId(), TipoLista.FAVORITOS));

        StatusListaResponse status = itemListaService.statusPorMidia(
                usuario.getEmail(), filme.getMidiaId());

        assertThat(status.naMinhaLista()).isFalse();
        assertThat(status.nosFavoritos()).isTrue();
    }

    @Test
    @DisplayName("Deve remover item da lista e rejeitar remoção inexistente")
    void deveRemoverItemDaLista() {
        Usuario usuario = criarUsuario("elena@ufma.br");
        Filme filme = criarFilme("Raízes da ilha", StatusMidia.ATIVA);

        itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(filme.getMidiaId(), TipoLista.MINHA_LISTA));

        itemListaService.remover(usuario.getEmail(), filme.getMidiaId(), TipoLista.MINHA_LISTA);
        assertThat(itemListaRepository.count()).isZero();

        assertThatThrownBy(() -> itemListaService.remover(
                usuario.getEmail(), filme.getMidiaId(), TipoLista.MINHA_LISTA))
                .isInstanceOfSatisfying(ResponseStatusException.class, ex ->
                        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    @DisplayName("Não deve adicionar mídia inexistente ou inativa")
    void naoDeveAdicionarMidiaInexistenteOuInativa() {
        Usuario usuario = criarUsuario("fabio@ufma.br");
        Filme inativa = criarFilme("Inativo", StatusMidia.INATIVA);

        assertThatThrownBy(() -> itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(UUID.randomUUID(), TipoLista.MINHA_LISTA)))
                .isInstanceOfSatisfying(ResponseStatusException.class, ex ->
                        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));

        assertThatThrownBy(() -> itemListaService.adicionar(
                usuario.getEmail(),
                new ItemListaRequest(inativa.getMidiaId(), TipoLista.FAVORITOS)))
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

    private Serie criarSerie(String titulo, StatusMidia status) {
        Serie serie = Serie.builder()
                .titulo(titulo)
                .sinopse("Sinopse")
                .dataLancamento(LocalDate.of(2025, 2, 1))
                .generos(List.of("Aventura"))
                .totalTemporadas(1)
                .status(status)
                .build();
        return (Serie) midiaRepository.save(serie);
    }
}
