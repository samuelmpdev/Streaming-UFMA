package com.lab_prog.streaming.dtos.avaliacao;

import java.util.UUID;

public record ResumoAvaliacaoResponse(
        UUID midiaId,
        double media,
        long total,
        Integer minhaNota
) {
}
