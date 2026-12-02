package com.lab_prog.streaming.controllers.avaliacao;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoRequest;
import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoResponse;
import com.lab_prog.streaming.dtos.avaliacao.AvaliacaoUsuarioResponse;
import com.lab_prog.streaming.dtos.avaliacao.ResumoAvaliacaoResponse;
import com.lab_prog.streaming.services.AvaliacaoService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/avaliacoes")
public class AvaliacaoController {

    private final AvaliacaoService avaliacaoService;

    public AvaliacaoController(AvaliacaoService avaliacaoService) {
        this.avaliacaoService = avaliacaoService;
    }

    @GetMapping("/midia/{midiaId}")
    public ResponseEntity<ResumoAvaliacaoResponse> buscarResumo(
            @PathVariable UUID midiaId,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(avaliacaoService.buscarResumo(midiaId, email));
    }

    @GetMapping("/minhas")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<List<AvaliacaoUsuarioResponse>> listarMinhas(
            Authentication authentication) {
        return ResponseEntity.ok(avaliacaoService.listarPorUsuario(authentication.getName()));
    }

    @PutMapping("/midia/{midiaId}")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<AvaliacaoResponse> avaliar(
            @PathVariable UUID midiaId,
            @Valid @RequestBody AvaliacaoRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(
                avaliacaoService.avaliar(authentication.getName(), midiaId, request));
    }

    @DeleteMapping("/midia/{midiaId}")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> remover(
            @PathVariable UUID midiaId,
            Authentication authentication) {
        avaliacaoService.remover(authentication.getName(), midiaId);
        return ResponseEntity.noContent().build();
    }
}
