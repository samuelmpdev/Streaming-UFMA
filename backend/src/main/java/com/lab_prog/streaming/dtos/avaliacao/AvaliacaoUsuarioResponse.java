package com.lab_prog.streaming.dtos.avaliacao;

import java.time.Instant;
import java.util.UUID;

import com.lab_prog.streaming.dtos.midia.MidiaResponse;

public record AvaliacaoUsuarioResponse(
        UUID midiaId,
        int nota,
        Instant avaliadoEm,
        MidiaResponse midia
) {
}
