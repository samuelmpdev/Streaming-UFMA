package com.lab_prog.streaming.services;

import java.text.Normalizer;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lab_prog.streaming.dtos.midia.MidiaResponse;
import com.lab_prog.streaming.model.entities.ConteudoAssistivel;
import com.lab_prog.streaming.model.entities.Midia;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.repositories.MidiaRepository;

@Service
public class MidiaService {

    private static final int LIMITE_EM_ALTA_PADRAO = 10;
    private static final int LIMITE_RECOMENDACOES_PADRAO = 6;
    private static final int LIMITE_MAXIMO = 50;
    private static final int PESO_DIRECAO = 3;
    private static final int PESO_GENERO = 1;
    private static final Set<String> VALORES_VAZIOS = Set.of("", "-", "--", "na", "n/a", "nao informado");
    private static final Pattern SEPARADOR_DIRETORES = Pattern.compile("[,;/|&]|\\s+e\\s+", Pattern.CASE_INSENSITIVE);
    private static final Pattern MARCAS_DIACRITICAS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final Pattern ESPACOS = Pattern.compile("\\s+");

    private final MidiaRepository midiaRepository;

    public MidiaService(MidiaRepository midiaRepository) {
        this.midiaRepository = midiaRepository;
    }

    public MidiaResponse buscarPorId(UUID midiaId) {
        return converterParaResponse(buscarEntidadeAtiva(midiaId));
    }

    public List<MidiaResponse> listar() {
        return midiaRepository.findByStatus(StatusMidia.ATIVA)
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    public List<MidiaResponse> buscarPorTitulo(String titulo) {
        return midiaRepository.findByStatusAndTituloContainingIgnoreCase(StatusMidia.ATIVA, titulo)
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    public List<MidiaResponse> listarDestaques() {
        return midiaRepository
                .findByDestaqueTrueAndStatus(StatusMidia.ATIVA)
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    public List<MidiaResponse> listarEmAlta() {
        return listarEmAlta(LIMITE_EM_ALTA_PADRAO);
    }

    public List<MidiaResponse> listarEmAlta(int limite) {
        int limiteAjustado = Math.clamp(limite, 1, LIMITE_MAXIMO);
        PageRequest paginacao = PageRequest.of(
                0,
                limiteAjustado,
                Sort.by(
                        Sort.Order.desc("visualizacoes"),
                        Sort.Order.desc("dataLancamento").nullsLast(),
                        Sort.Order.asc("titulo")
                )
        );
        return midiaRepository
                .findByStatus(StatusMidia.ATIVA, paginacao)
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    @Transactional
    public void registrarVisualizacao(UUID midiaId) {
        int atualizadas = midiaRepository.incrementarVisualizacoes(midiaId, StatusMidia.ATIVA);
        if (atualizadas == 0) {
            throw new IllegalArgumentException("Mídia não encontrada");
        }
    }

    @Transactional(readOnly = true)
    public List<MidiaResponse> recomendar(UUID midiaId) {
        return recomendar(midiaId, LIMITE_RECOMENDACOES_PADRAO);
    }

    @Transactional(readOnly = true)
    public List<MidiaResponse> recomendar(UUID midiaId, int limite) {
        int limiteAjustado = Math.clamp(limite, 1, LIMITE_MAXIMO);
        Midia referencia = buscarEntidadeAtiva(midiaId);

        Set<String> generosReferencia = extrairGenerosNormalizados(referencia);
        Set<String> diretoresReferencia = extrairDiretoresNormalizados(referencia);
        if (generosReferencia.isEmpty() && diretoresReferencia.isEmpty()) {
            return List.of();
        }

        return midiaRepository.findByStatus(StatusMidia.ATIVA)
                .stream()
                .filter(candidata -> !candidata.getMidiaId().equals(midiaId))
                .map(candidata -> new CandidataRecomendada(
                        candidata,
                        pontuarRecomendacao(candidata, generosReferencia, diretoresReferencia)
                ))
                .filter(item -> item.pontuacao() > 0)
                .sorted(Comparator
                        .comparingInt(CandidataRecomendada::pontuacao).reversed()
                        .thenComparing(item -> item.midia().getVisualizacoes(), Comparator.reverseOrder())
                        .thenComparing(item -> item.midia().getDataLancamento(), Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(item -> item.midia().getTitulo(), Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                .limit(limiteAjustado)
                .map(item -> converterParaResponse(item.midia()))
                .toList();
    }

    public List<MidiaResponse> listarLancamentos() {
        LocalDate hoje = LocalDate.now();
        LocalDate inicio = hoje.minusDays(30);

        return midiaRepository
                .findByDataLancamentoBetweenAndStatusOrderByDataLancamentoDesc(
                    inicio,
                    hoje,
                    StatusMidia.ATIVA
                )
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    private Midia buscarEntidadeAtiva(UUID midiaId) {
        Midia midia = midiaRepository.findById(midiaId)
                .orElseThrow(() -> new IllegalArgumentException("Mídia não encontrada"));

        if (midia.getStatus() != StatusMidia.ATIVA) {
            throw new IllegalArgumentException("Mídia não encontrada");
        }

        return midia;
    }

    private int pontuarRecomendacao(Midia candidata, Set<String> generosReferencia, Set<String> diretoresReferencia) {
        int generosEmComum = contarIntersecao(generosReferencia, extrairGenerosNormalizados(candidata));
        int diretoresEmComum = contarIntersecao(diretoresReferencia, extrairDiretoresNormalizados(candidata));
        return diretoresEmComum * PESO_DIRECAO + generosEmComum * PESO_GENERO;
    }

    private static int contarIntersecao(Set<String> referencia, Set<String> candidata) {
        if (referencia.isEmpty() || candidata.isEmpty()) {
            return 0;
        }
        int total = 0;
        for (String item : candidata) {
            if (referencia.contains(item)) {
                total++;
            }
        }
        return total;
    }

    private static Set<String> extrairGenerosNormalizados(Midia midia) {
        if (midia.getGeneros() == null || midia.getGeneros().isEmpty()) {
            return Set.of();
        }
        Set<String> generos = new HashSet<>();
        for (String genero : midia.getGeneros()) {
            String normalizado = normalizarTexto(genero);
            if (!VALORES_VAZIOS.contains(normalizado)) {
                generos.add(normalizado);
            }
        }
        return generos;
    }

    private static Set<String> extrairDiretoresNormalizados(Midia midia) {
        Map<String, String> ficha = midia.getFichaTecnica();
        if (ficha == null || ficha.isEmpty()) {
            return Set.of();
        }
        String direcao = ficha.get("direcao");
        if (direcao == null || VALORES_VAZIOS.contains(normalizarTexto(direcao))) {
            return Set.of();
        }
        Set<String> diretores = new HashSet<>();
        for (String parte : SEPARADOR_DIRETORES.split(direcao)) {
            String normalizado = normalizarTexto(parte);
            if (!VALORES_VAZIOS.contains(normalizado)) {
                diretores.add(normalizado);
            }
        }
        return diretores;
    }

    private static String normalizarTexto(String texto) {
        if (texto == null || texto.isBlank()) {
            return "";
        }
        String semAcentos = MARCAS_DIACRITICAS
                .matcher(Normalizer.normalize(texto, Normalizer.Form.NFD))
                .replaceAll("");
        return ESPACOS.matcher(semAcentos.trim()).replaceAll(" ").toLowerCase(Locale.ROOT);
    }

    private MidiaResponse converterParaResponse(Midia midia) {
        ConteudoAssistivel conteudo = midia instanceof ConteudoAssistivel c ? c : null;
        return new MidiaResponse(
                midia.getMidiaId(),
                midia.getClass().getSimpleName(),
                midia.getTitulo(),
                midia.getSinopse(),
                midia.getDataLancamento(),
                midia.getUrlPoster(),
                midia.getGeneros(),
                midia.getStatus(),
                conteudo == null ? null : conteudo.getDuracaoSegundos(),
                conteudo == null ? null : conteudo.getUrl(),
                midia.getClassificacaoIndicativa(),
                midia.getUf(),
                midia.getFichaTecnica(),
                midia.getVisualizacoes()
        );
    }

    private record CandidataRecomendada(Midia midia, int pontuacao) {
    }
}
