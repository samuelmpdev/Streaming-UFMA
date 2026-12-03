package com.lab_prog.streaming.services;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.HtmlUtils;

import com.lab_prog.streaming.model.entities.TokenRedefinicaoSenha;
import com.lab_prog.streaming.model.entities.Usuario;
import com.lab_prog.streaming.repositories.TokenRedefinicaoSenhaRepository;
import com.lab_prog.streaming.repositories.UsuarioRepository;

import jakarta.transaction.Transactional;

@Service
public class RecuperacaoSenhaService {

    static final Duration VALIDADE = Duration.ofMinutes(30);
    static final Duration INTERVALO_MINIMO = Duration.ofMinutes(1);

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UsuarioRepository usuarioRepository;
    private final TokenRedefinicaoSenhaRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EnvioEmail envioEmail;
    private final String frontendUrl;

    public RecuperacaoSenhaService(
            UsuarioRepository usuarioRepository,
            TokenRedefinicaoSenhaRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            EnvioEmail envioEmail,
            @Value("${frontend.url:http://localhost:3000}") String frontendUrl) {
        this.usuarioRepository = usuarioRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.envioEmail = envioEmail;
        this.frontendUrl = frontendUrl.strip().replaceAll("/+$", "");
    }

    // não avisa se o email existe
    @Transactional
    public void solicitar(String email) {
        Optional<Usuario> encontrado = usuarioRepository.findByEmail(email.strip());
        if (encontrado.isEmpty()) {
            return;
        }

        Usuario usuario = encontrado.get();
        Instant agora = Instant.now();
        if (tokenRepository.existsByUsuarioAndCriadoEmAfter(usuario, agora.minus(INTERVALO_MINIMO))) {
            return;
        }

        tokenRepository.invalidarPendentes(usuario, agora);

        String token = gerarToken();
        TokenRedefinicaoSenha registro = new TokenRedefinicaoSenha();
        registro.setUsuario(usuario);
        registro.setTokenHash(hash(token));
        registro.setCriadoEm(agora);
        registro.setExpiraEm(agora.plus(VALIDADE));
        tokenRepository.save(registro);

        enviarEmail(usuario, frontendUrl + "/redefinir-senha?token=" + token);
    }

    @Transactional
    public void redefinir(String token, String novaSenha) {
        Instant agora = Instant.now();
        TokenRedefinicaoSenha registro = tokenRepository.findByTokenHash(hash(token.strip()))
                .filter(t -> t.getUsadoEm() == null && t.getExpiraEm().isAfter(agora))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Link inválido ou expirado. Peça um novo."));

        Usuario usuario = registro.getUsuario();
        usuario.setSenhaHash(passwordEncoder.encode(novaSenha));
        usuarioRepository.save(usuario);

        registro.setUsadoEm(agora);
        tokenRepository.invalidarPendentes(usuario, agora);
    }

    private void enviarEmail(Usuario usuario, String link) {
        long minutos = VALIDADE.toMinutes();
        String nome = HtmlUtils.htmlEscape(usuario.getNome());
        String linkHtml = HtmlUtils.htmlEscape(link);

        String html = """
                <p>Olá, %s!</p>
                <p>Recebemos um pedido para redefinir a senha da sua conta no Streaming UFMA.</p>
                <p><a href="%s">Clique aqui para criar uma senha nova</a>. O link vale por %d minutos e só pode ser usado uma vez.</p>
                <p>Se não foi você, ignore este e-mail: sua senha continua a mesma.</p>
                """.formatted(nome, linkHtml, minutos);

        String texto = """
                Olá, %s!

                Recebemos um pedido para redefinir a senha da sua conta no Streaming UFMA.
                Para criar uma senha nova, abra o link abaixo. Ele vale por %d minutos e só pode ser usado uma vez.

                %s

                Se não foi você, ignore este e-mail: sua senha continua a mesma.
                """.formatted(usuario.getNome(), minutos, link);

        envioEmail.enviar(usuario.getEmail(), usuario.getNome(), "Redefinição de senha - Streaming UFMA", html, texto);
    }

    private static String gerarToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponível", e);
        }
    }
}
