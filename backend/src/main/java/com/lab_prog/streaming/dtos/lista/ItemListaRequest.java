package com.lab_prog.streaming.dtos.lista;

import java.util.UUID;

import com.lab_prog.streaming.model.entities.TipoLista;

import jakarta.validation.constraints.NotNull;

public record ItemListaRequest(
        @NotNull(message = "O ID da mídia é obrigatório")
        UUID midiaId,
        @NotNull(message = "O tipo da lista é obrigatório")
        TipoLista tipo
) {
}
