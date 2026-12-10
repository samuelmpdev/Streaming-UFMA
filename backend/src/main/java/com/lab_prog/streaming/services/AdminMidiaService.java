package com.lab_prog.streaming.services;

import java.net.URI;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.lab_prog.streaming.dtos.admin.FilmeAdminRequest;
import com.lab_prog.streaming.dtos.admin.MidiaAdminResponse;
import com.lab_prog.streaming.dtos.admin.MidiaAdminResumo;
import com.lab_prog.streaming.model.entities.Filme;
import com.lab_prog.streaming.model.entities.Midia;
import com.lab_prog.streaming.model.entities.StatusMidia;
import com.lab_prog.streaming.repositories.FilmeRepository;
import com.lab_prog.streaming.repositories.MidiaRepository;

@Service
public class AdminMidiaService {

    private static final Pattern RE_EDUPLAY = Pattern.compile("^/(?:app|portal)/video/(?:embed/)?(\\d+)/?$");
    private static final Pattern RE_ID_NUMERICO = Pattern.compile("^\\d+$");

    private final MidiaRepository midiaRepository;
    private final FilmeRepository filmeRepository;

    public AdminMidiaService(MidiaRepository midiaRepository, FilmeRepository filmeRepository) {
        this.midiaRepository = midiaRepository;
        this.filmeRepository = filmeRepository;
    }

    @Transactional(readOnly = true)
    public List<MidiaAdminResumo> listar() {
        return midiaRepository.findAll().stream()
                .sorted(Comparator.comparing(Midia::getTitulo, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                .map(MidiaAdminResumo::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public MidiaAdminResponse buscar(UUID midiaId) {
        return MidiaAdminResponse.from(buscarEntidade(midiaId));
    }

    @Transactional
    public MidiaAdminResponse criar(FilmeAdminRequest request) {
        Filme filme = new Filme();
        copiar(request, filme);
        return MidiaAdminResponse.from(filmeRepository.save(filme));
    }

    @Transactional
    public MidiaAdminResponse atualizar(UUID midiaId, FilmeAdminRequest request) {
        Midia midia = buscarEntidade(midiaId);
        if (!(midia instanceof Filme filme)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Só é possível editar filmes por aqui");
        }
        copiar(request, filme);
        return MidiaAdminResponse.from(filmeRepository.save(filme));
    }

    @Transactional
    public MidiaAdminResponse alterarStatus(UUID midiaId, boolean ativa) {
        Midia midia = buscarEntidade(midiaId);
        midia.setStatus(ativa ? StatusMidia.ATIVA : StatusMidia.INATIVA);
        // a sincronizacao com o UIRA respeita o que o admin escolheu
        midia.setDesativadaPeloAdmin(!ativa);
        return MidiaAdminResponse.from(midiaRepository.save(midia));
    }

    @Transactional
    public MidiaAdminResponse alterarDestaque(UUID midiaId, boolean destaque) {
        Midia midia = buscarEntidade(midiaId);
        midia.setDestaque(destaque);
        return MidiaAdminResponse.from(midiaRepository.save(midia));
    }

    private Midia buscarEntidade(UUID midiaId) {
        return midiaRepository.findById(midiaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mídia não encontrada"));
    }

    private void copiar(FilmeAdminRequest request, Filme filme) {
        filme.setTitulo(request.titulo().trim());
        filme.setSinopse(vazioParaNulo(request.sinopse()));
        filme.setDataLancamento(request.dataLancamento());
        filme.setUrlPoster(validarUrlHttp(request.urlPoster(), "pôster"));
        filme.setGeneros(limparGeneros(request.generos()));
        filme.setDuracaoSegundos(request.duracaoSegundos() == null ? 0 : request.duracaoSegundos());
        filme.setUrl(normalizarUrlVideo(request.urlVideo()));
        filme.setClassificacaoIndicativa(vazioParaNulo(request.classificacaoIndicativa()));
        filme.setUf(vazioParaNulo(request.uf()));
        filme.setFichaTecnica(limparFicha(request));
        if (request.destaque() != null) {
            filme.setDestaque(request.destaque());
        }
    }

    // O player precisa do id numerico do EduPlay: aceita o link do EduPlay (com ou sem /embed/) e o do player da UFMA
    // e guarda sempre no formato https://eduplay.rnp.br/app/video/embed/{id}
    static String normalizarUrlVideo(String bruto) {
        String texto = bruto == null ? "" : bruto.trim();
        URI uri = paraUri(texto);
        if (uri == null || uri.getHost() == null || !("http".equals(uri.getScheme()) || "https".equals(uri.getScheme()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O link do vídeo não é uma URL válida");
        }

        String host = uri.getHost().toLowerCase();
        if (host.equals("eduplay.rnp.br")) {
            Matcher m = RE_EDUPLAY.matcher(uri.getPath() == null ? "" : uri.getPath());
            if (!m.matches()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Use o link do vídeo com o número, como https://eduplay.rnp.br/app/video/embed/123456. "
                                + "Links com nome (url amigável) não funcionam");
            }
            return embedEduplay(m.group(1));
        }

        if (host.endsWith(".ufma.br")) {
            String id = parametro(uri.getRawQuery(), "videoId");
            if (id == null || !RE_ID_NUMERICO.matcher(id).matches()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "O link do player da UFMA precisa ter o videoId, como ...?videoId=123456");
            }
            return embedEduplay(id);
        }

        // outro endereco (ex.: arquivo .mp4): guarda como veio
        return texto;
    }

    private static String embedEduplay(String id) {
        return "https://eduplay.rnp.br/app/video/embed/" + id;
    }

    private static URI paraUri(String texto) {
        try {
            return URI.create(texto);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private static String parametro(String query, String nome) {
        if (query == null) {
            return null;
        }
        for (String par : query.split("&")) {
            int igual = par.indexOf('=');
            if (igual > 0 && par.substring(0, igual).equals(nome)) {
                return par.substring(igual + 1);
            }
        }
        return null;
    }

    private static String validarUrlHttp(String url, String campo) {
        String texto = vazioParaNulo(url);
        if (texto == null) {
            return null;
        }
        URI uri = paraUri(texto);
        if (uri == null || uri.getHost() == null || !("http".equals(uri.getScheme()) || "https".equals(uri.getScheme()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O link do " + campo + " não é uma URL válida");
        }
        return texto;
    }

    private static List<String> limparGeneros(List<String> generos) {
        List<String> limpos = new ArrayList<>();
        if (generos != null) {
            for (String genero : generos) {
                String g = vazioParaNulo(genero);
                if (g != null && !limpos.contains(g)) {
                    limpos.add(g);
                }
            }
        }
        return limpos;
    }

    private static LinkedHashMap<String, String> limparFicha(FilmeAdminRequest request) {
        if (request.fichaTecnica() == null) {
            return null;
        }
        LinkedHashMap<String, String> ficha = new LinkedHashMap<>();
        request.fichaTecnica().forEach((chave, valor) -> {
            String v = vazioParaNulo(valor);
            if (chave != null && v != null) {
                ficha.put(chave, v);
            }
        });
        return ficha.isEmpty() ? null : ficha;
    }

    private static String vazioParaNulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
