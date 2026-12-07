package com.lab_prog.streaming.services;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.lab_prog.streaming.dtos.lista.ItemListaRequest;
import com.lab_prog.streaming.dtos.lista.ItemListaResponse;
import com.lab_prog.streaming.dtos.lista.StatusListaResponse;
import com.lab_prog.streaming.dtos.midia.MidiaResponse;
import com.lab_prog.streaming.model.entities.ItemLista;
import com.lab_prog.streaming.model.entities.ItemListaId;
import com.lab_prog.streaming.model.entities.Midia;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.model.entities.TipoLista;
import com.lab_prog.streaming.model.entities.Usuario;
import com.lab_prog.streaming.repositories.ItemListaRepository;
import com.lab_prog.streaming.repositories.MidiaRepository;
import com.lab_prog.streaming.repositories.UsuarioRepository;

@Service
public class ItemListaService {

    private final ItemListaRepository itemListaRepository;
    private final UsuarioRepository usuarioRepository;
    private final MidiaRepository midiaRepository;

    public ItemListaService(
            ItemListaRepository itemListaRepository,
            UsuarioRepository usuarioRepository,
            MidiaRepository midiaRepository) {
        this.itemListaRepository = itemListaRepository;
        this.usuarioRepository = usuarioRepository;
        this.midiaRepository = midiaRepository;
    }

    /** Adiciona uma mídia ativa à lista informada do usuário (operação idempotente). */
    @Transactional
    public ItemListaResponse adicionar(String email, ItemListaRequest request) {
        if (request.midiaId() == null || request.tipo() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mídia e tipo da lista são obrigatórios");
        }

        Usuario usuario = buscarUsuarioPorEmail(email);
        Midia midia = buscarMidiaAtiva(request.midiaId());

        ItemListaId id = new ItemListaId(usuario.getUserId(), midia.getMidiaId(), request.tipo());
        ItemLista item = itemListaRepository.findById(id)
                .orElseGet(() -> itemListaRepository.save(
                        new ItemLista(id, usuario, midia, Instant.now())));

        return converterParaResponse(item);
    }

    /** Remove uma mídia da lista especificada do usuário. */
    @Transactional
    public void remover(String email, UUID midiaId, TipoLista tipo) {
        Usuario usuario = buscarUsuarioPorEmail(email);
        ItemListaId id = new ItemListaId(usuario.getUserId(), midiaId, tipo);

        if (!itemListaRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Item não encontrado na lista");
        }

        itemListaRepository.deleteById(id);
    }

    /** Lista os itens ativos do usuário, filtrados opcionalmente por tipo de lista. */
    @Transactional(readOnly = true)
    public List<ItemListaResponse> listar(String email, TipoLista tipo) {
        Usuario usuario = buscarUsuarioPorEmail(email);

        List<ItemLista> itens = tipo != null
                ? itemListaRepository.listar(usuario.getUserId(), tipo)
                : itemListaRepository.listarPorUsuario(usuario.getUserId());

        return itens.stream()
                .filter(item -> item.getMidia().getStatus() == StatusMidia.ATIVA)
                .map(this::converterParaResponse)
                .toList();
    }

    /** Verifica se uma mídia está na Minha Lista e nos Favoritos do usuário. */
    @Transactional(readOnly = true)
    public StatusListaResponse statusPorMidia(String email, UUID midiaId) {
        Usuario usuario = buscarUsuarioPorEmail(email);
        buscarMidiaAtiva(midiaId);

        boolean naMinhaLista = itemListaRepository.existsById(
                new ItemListaId(usuario.getUserId(), midiaId, TipoLista.MINHA_LISTA));
        boolean nosFavoritos = itemListaRepository.existsById(
                new ItemListaId(usuario.getUserId(), midiaId, TipoLista.FAVORITOS));

        return new StatusListaResponse(midiaId, naMinhaLista, nosFavoritos);
    }

    private Usuario buscarUsuarioPorEmail(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"));
    }

    private Midia buscarMidiaAtiva(UUID midiaId) {
        Midia midia = midiaRepository.findById(midiaId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Mídia não encontrada"));

        if (midia.getStatus() != StatusMidia.ATIVA) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Mídia não encontrada");
        }

        return midia;
    }

    private ItemListaResponse converterParaResponse(ItemLista item) {
        return new ItemListaResponse(
                item.getId().getMidiaId(),
                item.getId().getTipo(),
                item.getAdicionadoEm(),
                MidiaResponse.from(item.getMidia()));
    }
}
