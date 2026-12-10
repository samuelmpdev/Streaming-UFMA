package com.lab_prog.streaming.controllers.admin;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.lab_prog.streaming.dtos.admin.DestaqueAdminRequest;
import com.lab_prog.streaming.dtos.admin.FilmeAdminRequest;
import com.lab_prog.streaming.dtos.admin.MidiaAdminResponse;
import com.lab_prog.streaming.dtos.admin.MidiaAdminResumo;
import com.lab_prog.streaming.dtos.admin.StatusAdminRequest;
import com.lab_prog.streaming.services.AdminMidiaService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

// Tudo em /admin/** exige ROLE_ADMIN (SecurityConfig)
@RestController
@RequestMapping("/admin/contents")
@SecurityRequirement(name = "bearerAuth")
public class AdminMidiaController {

    private final AdminMidiaService adminMidiaService;

    public AdminMidiaController(AdminMidiaService adminMidiaService) {
        this.adminMidiaService = adminMidiaService;
    }

    @GetMapping
    public List<MidiaAdminResumo> listar() {
        return adminMidiaService.listar();
    }

    @GetMapping("/{id}")
    public MidiaAdminResponse buscar(@PathVariable UUID id) {
        return adminMidiaService.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MidiaAdminResponse criar(@Valid @RequestBody FilmeAdminRequest request) {
        return adminMidiaService.criar(request);
    }

    @PutMapping("/{id}")
    public MidiaAdminResponse atualizar(@PathVariable UUID id, @Valid @RequestBody FilmeAdminRequest request) {
        return adminMidiaService.atualizar(id, request);
    }

    @PatchMapping("/{id}/status")
    public MidiaAdminResponse alterarStatus(@PathVariable UUID id, @Valid @RequestBody StatusAdminRequest request) {
        return adminMidiaService.alterarStatus(id, request.ativa());
    }

    @PatchMapping("/{id}/destaque")
    public MidiaAdminResponse alterarDestaque(@PathVariable UUID id, @Valid @RequestBody DestaqueAdminRequest request) {
        return adminMidiaService.alterarDestaque(id, request.destaque());
    }
}
