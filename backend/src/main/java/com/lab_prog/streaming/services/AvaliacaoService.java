package com.lab_prog.streaming.services;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoRequest;
import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoResponse;
import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoUsuarioResponse;
import com.lab_prog.streaming.dtos.avaliacao.ResumoAvaliacaoResponse;
import com.lab_prog.streaming.dtos.midia.MidiaResponse;
import com.lab_prog.streaming.model.entities.Avaliacao;
import com.lab_prog.streaming.model.entities.AvaliacaoId;
import com.lab_prog.streaming.model.entities.Midia;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.model.entities.Usuario;
import com.lab_prog.streaming.repositories.AvaliacaoRepository;
import com.lab_prog.streaming.repositories.MidiaRepository;
import com.lab_prog.streaming.repositories.UsuarioRepository;

@Service
public class AvaliacaoService {

    private static final int NOTA_MINIMA = 1;
    private static final int NOTA_MAXIMA = 5;

    private final AvaliacaoRepository avaliacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final MidiaRepository midiaRepository;

    public AvaliacaoService(
            AvaliacaoRepository avaliacaoRepository,
            UsuarioRepository usuarioRepository,
            MidiaRepository midiaRepository) {
        this.avaliacaoRepository = avaliacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.midiaRepository = midiaRepository;
    }

    /** Cria ou atualiza a avaliação em estrelas (1 a 5) do usuário para uma mídia ativa. */
    @Transactional
    public AvaliacaoResponse avaliar(String email, UUID midiaId, AvaliacaoRequest request) {
        if (request == null || request.nota() == null
                || request.nota() < NOTA_MINIMA || request.nota() > NOTA_MAXIMA) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A nota deve ser entre 1 e 5 estrelas");
        }

        Usuario usuario = buscarUsuarioPorEmail(email);
        Midia midia = buscarMidiaAtiva(midiaId);

        AvaliacaoId id = new AvaliacaoId(usuario.getUserId(), midia.getMidiaId());
        Avaliacao avaliacao = avaliacaoRepository.findById(id)
                .orElseGet(() -> new Avaliacao(id, usuario, midia, request.nota(), Instant.now()));

        avaliacao.setNota(request.nota());
        avaliacao.setAvaliadoEm(Instant.now());

        // Flush garante que as consultas agregadas abaixo reflitam a nota recém-salva na mesma transação.
        Avaliacao salva = avaliacaoRepository.saveAndFlush(avaliacao);

        double media = calcularMedia(midiaId);
        long total = avaliacaoRepository.totalPorMidia(midiaId);

        return new AvaliacaoResponse(
                midiaId,
                salva.getNota(),
                salva.getAvaliadoEm(),
                media,
                total);
    }

    /** Remove a avaliação do usuário para a mídia informada. */
    @Transactional
    public void remover(String email, UUID midiaId) {
        Usuario usuario = buscarUsuarioPorEmail(email);
        AvaliacaoId id = new AvaliacaoId(usuario.getUserId(), midiaId);

        if (!avaliacaoRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Avaliação não encontrada");
        }

        avaliacaoRepository.deleteById(id);
    }

    /** Retorna a média, o total de avaliações da mídia e, quando autenticado, a nota do usuário. */
    @Transactional(readOnly = true)
    public ResumoAvaliacaoResponse buscarResumo(UUID midiaId, String emailAutenticado) {
        buscarMidiaAtiva(midiaId);

        double media = calcularMedia(midiaId);
        long total = avaliacaoRepository.totalPorMidia(midiaId);

        Integer minhaNota = null;
        if (emailAutenticado != null && !emailAutenticado.isBlank()) {
            minhaNota = usuarioRepository.findByEmail(emailAutenticado)
                    .flatMap(usuario -> avaliacaoRepository.findById(
                            new AvaliacaoId(usuario.getUserId(), midiaId)))
                    .map(Avaliacao::getNota)
                    .orElse(null);
        }

        return new ResumoAvaliacaoResponse(midiaId, media, total, minhaNota);
    }

    /** Lista todas as avaliações feitas pelo usuário para mídias ativas. */
    @Transactional(readOnly = true)
    public List<AvaliacaoUsuarioResponse> listarPorUsuario(String email) {
        Usuario usuario = buscarUsuarioPorEmail(email);

        return avaliacaoRepository.listarPorUsuario(usuario.getUserId())
                .stream()
                .filter(a -> a.getMidia().getStatus() == StatusMidia.ATIVA)
                .map(a -> new AvaliacaoUsuarioResponse(
                        a.getId().getMidiaId(),
                        a.getNota(),
                        a.getAvaliadoEm(),
                        MidiaResponse.from(a.getMidia())))
                .toList();
    }

    private double calcularMedia(UUID midiaId) {
        Double media = avaliacaoRepository.mediaPorMidia(midiaId);
        return media != null ? media : 0.0;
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
}
