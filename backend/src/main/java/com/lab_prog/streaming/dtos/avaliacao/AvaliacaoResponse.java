package com.lab_prog.streaming.dtos.avaliacao;

import java.time.Instant;
import java.util.UUID;

public record AvaliacaoResponse(
        UUID midiaId,
        int nota,
        Instant avaliadoEm,
        double mediaGeral,
        long totalAvaliacoes
) {
}
