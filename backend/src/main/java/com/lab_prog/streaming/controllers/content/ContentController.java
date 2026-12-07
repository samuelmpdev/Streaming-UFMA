
package com.lab_prog.streaming.controllers.content;

import com.lab_prog.streaming.dtos.midia.MidiaResponse;
import com.lab_prog.streaming.services.MidiaService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/contents")
public class ContentController {

    private final MidiaService midiaService;

    public ContentController(MidiaService midiaService) {
        this.midiaService = midiaService;
    }

    // GET /api/contents
    @GetMapping
    public List<MidiaResponse> listar() {
        return midiaService.listar();
    }

    // GET /api/contents/{id}
    @GetMapping("/{id}")
    public MidiaResponse buscarPorId(@PathVariable UUID id) {
        try {
            return midiaService.buscarPorId(id);
        } catch (IllegalArgumentException e) {
            // Mídia inexistente ou inativa: 404 em vez de erro 500
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage());
        }
    }

    // GET /api/contents/{id}/recommendations
    @GetMapping("/{id}/recommendations")
    public List<MidiaResponse> recomendar(
            @PathVariable UUID id,
            @RequestParam(defaultValue = "6") int limit) {
        try {
            return midiaService.recomendar(id, limit);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage());
        }
    }

    // POST /api/contents/{id}/views
    @PostMapping("/{id}/views")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> registrarVisualizacao(@PathVariable UUID id) {
        try {
            midiaService.registrarVisualizacao(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage());
        }
    }

    // GET /api/contents/featured
    @GetMapping("/featured")
    public List<MidiaResponse> listarDestaques() {
        return midiaService.listarDestaques();
    }

    // GET /api/contents/trending
    @GetMapping("/trending")
    public List<MidiaResponse> listarEmAlta(@RequestParam(defaultValue = "10") int limit) {
        return midiaService.listarEmAlta(limit);
    }

    // GET /api/contents/new-releases
    @GetMapping("/new-releases")
    public List<MidiaResponse> listarLancamentos() {
        return midiaService.listarLancamentos();
    }
}