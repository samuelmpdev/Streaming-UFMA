package com.lab_prog.streaming.dtos.lista;

import java.util.UUID;

public record StatusListaResponse(
        UUID midiaId,
        boolean naMinhaLista,
        boolean nosFavoritos
) {
}
