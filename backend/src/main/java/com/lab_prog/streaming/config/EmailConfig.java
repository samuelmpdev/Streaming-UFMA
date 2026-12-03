package com.lab_prog.streaming.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.lab_prog.streaming.services.AppsScriptEnvioEmail;
import com.lab_prog.streaming.services.EnvioEmail;
import com.lab_prog.streaming.services.SmtpEnvioEmail;

// apps script > smtp > so log
@Configuration
public class EmailConfig {

    private static final Logger log = LoggerFactory.getLogger(EmailConfig.class);

    @Bean
    public EnvioEmail envioEmail(
            @Value("${email.relay.url:}") String relayUrl,
            @Value("${email.relay.segredo:}") String relaySegredo,
            @Value("${email.smtp.host:}") String smtpHost,
            @Value("${email.smtp.port:587}") int smtpPorta,
            @Value("${email.smtp.usuario:}") String smtpUsuario,
            @Value("${email.smtp.senha:}") String smtpSenha,
            @Value("${email.smtp.starttls-obrigatorio:true}") boolean starttlsObrigatorio,
            @Value("${email.remetente:}") String remetente,
            @Value("${email.remetente-nome:Streaming UFMA}") String remetenteNome) {

        if (!relayUrl.isBlank()) {
            if (!relaySegredo.isBlank()) {
                log.info("E-mails serão enviados pelo Google Apps Script");
                return new AppsScriptEnvioEmail(relayUrl, relaySegredo, remetenteNome);
            }
            log.warn("MAIL_RELAY_URL definida, mas MAIL_RELAY_SECRET está vazio: o Apps Script recusaria o envio");
        }

        if (!smtpHost.isBlank()) {
            log.info("E-mails serão enviados por SMTP ({})", smtpHost.strip());
        }
        return new SmtpEnvioEmail(smtpHost, smtpPorta, smtpUsuario, smtpSenha, starttlsObrigatorio, remetente, remetenteNome);
    }
}
