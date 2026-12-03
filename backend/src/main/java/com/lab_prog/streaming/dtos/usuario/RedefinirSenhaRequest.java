package com.lab_prog.streaming.dtos.usuario;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RedefinirSenhaRequest(
        @NotBlank(message = "O link de redefinição é obrigatório")
        @Size(max = 100, message = "Link de redefinição inválido")
        String token,

        @NotBlank(message = "A nova senha é obrigatória")
        @Size(min = 8, message = "A senha deve ter pelo menos 8 caracteres")
        String novaSenha
) {
}
