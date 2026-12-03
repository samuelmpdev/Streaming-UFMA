package com.lab_prog.streaming.repositories;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.lab_prog.streaming.model.entities.TokenRedefinicaoSenha;
import com.lab_prog.streaming.model.entities.Usuario;

public interface TokenRedefinicaoSenhaRepository extends JpaRepository<TokenRedefinicaoSenha, UUID> {

    Optional<TokenRedefinicaoSenha> findByTokenHash(String tokenHash);

    boolean existsByUsuarioAndCriadoEmAfter(Usuario usuario, Instant instante);

    // clearAutomatically: senão o token já carregado continua valendo na mesma transação
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update TokenRedefinicaoSenha t set t.usadoEm = :agora where t.usuario = :usuario and t.usadoEm is null")
    int invalidarPendentes(@Param("usuario") Usuario usuario, @Param("agora") Instant agora);
}
