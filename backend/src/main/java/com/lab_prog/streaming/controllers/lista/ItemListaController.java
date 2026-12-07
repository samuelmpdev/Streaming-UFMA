package com.lab_prog.streaming.controllers.lista;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.lab_prog.streaming.dtos.lista.ItemListaRequest;
import com.lab_prog.streaming.dtos.lista.ItemListaResponse;
import com.lab_prog.streaming.dtos.lista.StatusListaResponse;
import com.lab_prog.streaming.model.entities.TipoLista;
import com.lab_prog.streaming.services.ItemListaService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/listas")
@SecurityRequirement(name = "bearerAuth")
public class ItemListaController {

    private final ItemListaService itemListaService;

    public ItemListaController(ItemListaService itemListaService) {
        this.itemListaService = itemListaService;
    }

    @GetMapping
    public ResponseEntity<List<ItemListaResponse>> listar(
            @RequestParam(required = false) TipoLista tipo,
            Authentication authentication) {
        return ResponseEntity.ok(itemListaService.listar(authentication.getName(), tipo));
    }

    @GetMapping("/status/{midiaId}")
    public ResponseEntity<StatusListaResponse> buscarStatus(
            @PathVariable UUID midiaId,
            Authentication authentication) {
        return ResponseEntity.ok(
                itemListaService.statusPorMidia(authentication.getName(), midiaId));
    }

    @PostMapping
    public ResponseEntity<ItemListaResponse> adicionar(
            @Valid @RequestBody ItemListaRequest request,
            Authentication authentication) {
        ItemListaResponse response = itemListaService.adicionar(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{tipo}/{midiaId}")
    public ResponseEntity<Void> remover(
            @PathVariable TipoLista tipo,
            @PathVariable UUID midiaId,
            Authentication authentication) {
        itemListaService.remover(authentication.getName(), midiaId, tipo);
        return ResponseEntity.noContent().build();
    }
}
