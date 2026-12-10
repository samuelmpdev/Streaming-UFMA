package com.lab_prog.streaming.dtos.admin;

import java.time.LocalDate;
import java.util.UUID;

import org.hibernate.Hibernate;

import com.lab_prog.streaming.model.entities.Midia;
import com.lab_prog.streaming.model.entities.StatusMidia;

public record MidiaAdminResumo(
        UUID midiaId,
        String tipo,
        String titulo,
        LocalDate dataLancamento,
        String urlPoster,
        StatusMidia status,
        boolean destaque,
        String origem,
        long visualizacoes
) {
    public static MidiaAdminResumo from(Midia midia) {
        return new MidiaAdminResumo(
                midia.getMidiaId(),
                Hibernate.getClass(midia).getSimpleName(),
                midia.getTitulo(),
                midia.getDataLancamento(),
                midia.getUrlPoster(),
                midia.getStatus(),
                midia.isDestaque(),
                midia.getOrigem(),
                midia.getVisualizacoes()
        );
    }
}
