package com.lab_prog.streaming.controllers.admin;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.lab_prog.streaming.services.ArmazenamentoPoster;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/admin/posters")
@SecurityRequirement(name = "bearerAuth")
public class AdminPosterController {

    private final ArmazenamentoPoster armazenamentoPoster;

    public AdminPosterController(ArmazenamentoPoster armazenamentoPoster) {
        this.armazenamentoPoster = armazenamentoPoster;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> enviar(@RequestPart("arquivo") MultipartFile arquivo) {
        try {
            return Map.of("url", armazenamentoPoster.enviar(arquivo.getBytes()));
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não foi possível ler a imagem enviada");
        }
    }
}
