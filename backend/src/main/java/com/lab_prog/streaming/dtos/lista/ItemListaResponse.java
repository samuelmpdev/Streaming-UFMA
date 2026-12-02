package com.lab_prog.streaming.dtos.lista;

import java.time.Instant;
import java.util.UUID;

import com.lab_prog.streaming.dtos.midia.MidiaResponse;
import com.lab_prog.streaming.model.entities.TipoLista;

public record ItemListaResponse(
        UUID midiaId,
        TipoLista tipo,
        Instant adicionadoEm,
        MidiaResponse midia
) {
}
