package com.lab_prog.streaming.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import com.lab_prog.streaming.config.PasswordConfig;
import com.lab_prog.streaming.model.entities.TokenRedefinicaoSenha;
import com.lab_prog.streaming.model.entities.Usuario;
import com.lab_prog.streaming.repositories.TokenRedefinicaoSenhaRepository;
import com.lab_prog.streaming.repositories.UsuarioRepository;

@DataJpaTest
@Import({ RecuperacaoSenhaService.class, PasswordConfig.class, RecuperacaoSenhaServiceTest.EmailFalso.class })
class RecuperacaoSenhaServiceTest {

    static class EmailFalso implements EnvioEmail {
        record Enviado(String para, String html, String texto) {
        }

        final List<Enviado> enviados = new ArrayList<>();

        @Override
        public void enviar(String paraEmail, String paraNome, String assunto, String html, String texto) {
            enviados.add(new Enviado(paraEmail, html, texto));
        }
    }

    @Autowired
    private RecuperacaoSenhaService recuperacaoSenhaService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TokenRedefinicaoSenhaRepository tokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailFalso emailFalso;

    private Usuario usuario;

    @BeforeEach
    void criarUsuario() {
        emailFalso.enviados.clear();
        usuario = usuarioRepository.save(new Usuario("<b>Ana</b>", "ana@example.com", passwordEncoder.encode("senhaAntiga1")));
    }

    private String tokenDoUltimoEmail() {
        String texto = emailFalso.enviados.getLast().texto();
        return texto.substring(texto.indexOf("token=") + "token=".length()).lines().findFirst().orElseThrow();
    }

    @Test
    @DisplayName("Deve enviar o link por e-mail e guardar só o hash do token")
    void deveEnviarLinkEGuardarSoOHash() {
        recuperacaoSenhaService.solicitar("ana@example.com");

        assertThat(emailFalso.enviados).hasSize(1);
        assertThat(emailFalso.enviados.getFirst().para()).isEqualTo("ana@example.com");
        assertThat(emailFalso.enviados.getFirst().texto()).contains("http://localhost:3000/redefinir-senha?token=");
        assertThat(emailFalso.enviados.getFirst().html()).contains("&lt;b&gt;Ana&lt;/b&gt;").doesNotContain("<b>Ana</b>");

        String token = tokenDoUltimoEmail();
        List<TokenRedefinicaoSenha> salvos = tokenRepository.findAll();
        assertThat(salvos).hasSize(1);
        assertThat(salvos.getFirst().getTokenHash()).isEqualTo(RecuperacaoSenhaService.hash(token)).isNotEqualTo(token);
    }

    @Test
    @DisplayName("Não deve enviar nada nem dar erro para e-mail sem conta")
    void naoDeveRevelarEmailInexistente() {
        recuperacaoSenhaService.solicitar("ninguem@example.com");

        assertThat(emailFalso.enviados).isEmpty();
        assertThat(tokenRepository.count()).isZero();
    }

    @Test
    @DisplayName("Deve trocar a senha com o link e não aceitar o mesmo link de novo")
    void deveRedefinirSenhaUmaVezSo() {
        recuperacaoSenhaService.solicitar("ana@example.com");
        String token = tokenDoUltimoEmail();

        recuperacaoSenhaService.redefinir(token, "senhaNova123");

        Usuario atualizado = usuarioRepository.findByEmail("ana@example.com").orElseThrow();
        assertThat(passwordEncoder.matches("senhaNova123", atualizado.getSenhaHash())).isTrue();
        assertThatThrownBy(() -> recuperacaoSenhaService.redefinir(token, "outraSenha123"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(400));
    }

    @Test
    @DisplayName("Deve recusar link expirado ou inventado")
    void deveRecusarLinkExpiradoOuInventado() {
        recuperacaoSenhaService.solicitar("ana@example.com");
        String token = tokenDoUltimoEmail();
        TokenRedefinicaoSenha registro = tokenRepository.findAll().getFirst();
        registro.setExpiraEm(Instant.now().minusSeconds(1));
        tokenRepository.save(registro);

        for (String t : new String[] { token, "token-que-nunca-existiu" }) {
            assertThatThrownBy(() -> recuperacaoSenhaService.redefinir(t, "senhaNova123"))
                    .isInstanceOfSatisfying(ResponseStatusException.class,
                            ex -> assertThat(ex.getStatusCode().value()).isEqualTo(400));
        }
        Usuario semMudanca = usuarioRepository.findByEmail("ana@example.com").orElseThrow();
        assertThat(passwordEncoder.matches("senhaAntiga1", semMudanca.getSenhaHash())).isTrue();
    }

    @Test
    @DisplayName("Não deve mandar outro e-mail se um foi pedido há menos de 1 minuto")
    void deveLimitarPedidosSeguidos() {
        recuperacaoSenhaService.solicitar("ana@example.com");
        recuperacaoSenhaService.solicitar("ana@example.com");

        assertThat(emailFalso.enviados).hasSize(1);
        assertThat(tokenRepository.count()).isEqualTo(1);
    }

    @Test
    @DisplayName("Um link novo deve invalidar o anterior")
    void linkNovoInvalidaOAnterior() {
        recuperacaoSenhaService.solicitar("ana@example.com");
        String tokenAntigo = tokenDoUltimoEmail();
        TokenRedefinicaoSenha primeiro = tokenRepository.findAll().getFirst();
        primeiro.setCriadoEm(Instant.now().minusSeconds(120));
        tokenRepository.saveAndFlush(primeiro);

        recuperacaoSenhaService.solicitar("ana@example.com");
        String tokenNovo = tokenDoUltimoEmail();

        assertThat(tokenNovo).isNotEqualTo(tokenAntigo);
        assertThatThrownBy(() -> recuperacaoSenhaService.redefinir(tokenAntigo, "senhaNova123"))
                .isInstanceOf(ResponseStatusException.class);
        recuperacaoSenhaService.redefinir(tokenNovo, "senhaNova123");
    }
}
