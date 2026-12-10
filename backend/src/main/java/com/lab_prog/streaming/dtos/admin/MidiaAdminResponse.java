package com.lab_prog.streaming.dtos.admin;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.hibernate.Hibernate;

import com.lab_prog.streaming.model.entities.ConteudoAssistivel;
import com.lab_prog.streaming.model.entities.Midia;
import com.lab_prog.streaming.model.entities.StatusMidia;

public record MidiaAdminResponse(
        UUID midiaId,
        String tipo,
        String titulo,
        String sinopse,
        LocalDate dataLancamento,
        String urlPoster,
        List<String> generos,
        StatusMidia status,
        boolean desativadaPeloAdmin,
        boolean destaque,
        String origem,
        long visualizacoes,
        Integer duracaoSegundos,
        String urlVideo,
        String classificacaoIndicativa,
        String uf,
        Map<String, String> fichaTecnica
) {
    public static MidiaAdminResponse from(Midia midia) {
        Integer duracao = null;
        String urlVideo = null;
        if (midia instanceof ConteudoAssistivel conteudo) {
            duracao = conteudo.getDuracaoSegundos();
            urlVideo = conteudo.getUrl();
        }
        return new MidiaAdminResponse(
                midia.getMidiaId(),
                Hibernate.getClass(midia).getSimpleName(),
                midia.getTitulo(),
                midia.getSinopse(),
                midia.getDataLancamento(),
                midia.getUrlPoster(),
                midia.getGeneros() != null ? List.copyOf(midia.getGeneros()) : List.of(),
                midia.getStatus(),
                midia.isDesativadaPeloAdmin(),
                midia.isDestaque(),
                midia.getOrigem(),
                midia.getVisualizacoes(),
                duracao,
                urlVideo,
                midia.getClassificacaoIndicativa(),
                midia.getUf(),
                midia.getFichaTecnica() != null ? midia.getFichaTecnica() : Map.of()
        );
    }
}
