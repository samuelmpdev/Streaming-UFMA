package com.lab_prog.streaming.dtos.admin;

import jakarta.validation.constraints.NotNull;

public record DestaqueAdminRequest(@NotNull(message = "Informe se a mídia é destaque") Boolean destaque) {
}
