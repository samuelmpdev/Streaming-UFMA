package com.lab_prog.streaming.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.lab_prog.streaming.services.AppsScriptEnvioEmail;
import com.lab_prog.streaming.services.EnvioEmail;
import com.lab_prog.streaming.services.SmtpEnvioEmail;

class EmailConfigTest {

    private final EmailConfig config = new EmailConfig();

    private EnvioEmail escolher(String relayUrl, String relaySegredo, String smtpHost) {
        return config.envioEmail(relayUrl, relaySegredo, smtpHost, 587, "", "", true, "projeto@gmail.com", "Streaming UFMA");
    }

    @Test
    @DisplayName("Com URL e segredo do Apps Script, deve usá-lo mesmo com SMTP configurado")
    void devePreferirAppsScript() {
        assertThat(escolher("https://script.google.com/macros/s/abc/exec", "segredo", "smtp.gmail.com"))
                .isInstanceOf(AppsScriptEnvioEmail.class);
    }

    @Test
    @DisplayName("Com a URL do Apps Script mas sem segredo, deve cair no SMTP")
    void semSegredoUsaSmtp() {
        assertThat(escolher("https://script.google.com/macros/s/abc/exec", " ", "smtp.gmail.com"))
                .isInstanceOf(SmtpEnvioEmail.class);
    }

    @Test
    @DisplayName("Sem nada configurado, deve usar o SMTP, que só escreve no log")
    void semNadaConfiguradoSoLoga() {
        assertThat(escolher("", "", "")).isInstanceOf(SmtpEnvioEmail.class);
    }
}
