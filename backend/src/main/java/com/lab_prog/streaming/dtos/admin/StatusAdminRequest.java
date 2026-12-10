package com.lab_prog.streaming.dtos.admin;

import jakarta.validation.constraints.NotNull;

public record StatusAdminRequest(@NotNull(message = "Informe se a mídia fica ativa") Boolean ativa) {
}
