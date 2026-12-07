package com.lab_prog.streaming.dtos.midia;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.hibernate.Hibernate;

import com.lab_prog.streaming.model.entities.ConteudoAssistivel;
import com.lab_prog.streaming.model.entities.Midia;
import com.lab_prog.streaming.model.entities.StatusMidia;

public record MidiaResponse(
        UUID midiaId,
        String tipo,
        String titulo,
        String sinopse,
        LocalDate dataLancamento,
        String urlPoster,
        List<String> generos,
        StatusMidia status,
        // Só para filmes e episódios (nulos em séries)
        Integer duracaoSegundos,
        String urlVideo,
        String classificacaoIndicativa,
        String uf,
        Map<String, String> fichaTecnica,
        long visualizacoes
) {
    /** Converte uma entidade Midia para o DTO de resposta. */
    public static MidiaResponse from(Midia midia) {

        Integer duracaoSegundos = null;
        String urlVideo = null;

        // Filmes e episódios possuem conteúdo assistível.
        if (midia instanceof ConteudoAssistivel conteudo) {
            duracaoSegundos = conteudo.getDuracaoSegundos();
            urlVideo = conteudo.getUrl();
        }

        return new MidiaResponse(
                midia.getMidiaId(),
                Hibernate.getClass(midia).getSimpleName(),
                midia.getTitulo(),
                midia.getSinopse(),
                midia.getDataLancamento(),
                midia.getUrlPoster(),
                midia.getGeneros() != null ? List.copyOf(midia.getGeneros()) : List.of(),
                midia.getStatus(),
                duracaoSegundos,
                urlVideo,
                midia.getClassificacaoIndicativa(),
                midia.getUf(),
                midia.getFichaTecnica() != null ? midia.getFichaTecnica() : Map.of(),
                midia.getVisualizacoes()
        );
    }
}
