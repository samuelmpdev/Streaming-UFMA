package com.lab_prog.streaming.dtos.admin;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FilmeAdminRequest(
        @NotBlank(message = "O título é obrigatório")
        @Size(max = 200, message = "O título deve ter no máximo 200 caracteres")
        String titulo,

        String sinopse,

        LocalDate dataLancamento,

        @Size(max = 2048, message = "O link do pôster é grande demais")
        String urlPoster,

        List<String> generos,

        @Min(value = 0, message = "A duração não pode ser negativa")
        Integer duracaoSegundos,

        @NotBlank(message = "O link do vídeo é obrigatório")
        @Size(max = 2048, message = "O link do vídeo é grande demais")
        String urlVideo,

        @Size(max = 10, message = "A classificação deve ter no máximo 10 caracteres")
        String classificacaoIndicativa,

        @Size(max = 10, message = "A UF deve ter no máximo 10 caracteres")
        String uf,

        Map<String, String> fichaTecnica,

        Boolean destaque
) {
}
