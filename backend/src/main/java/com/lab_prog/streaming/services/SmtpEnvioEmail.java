package com.lab_prog.streaming.services;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.util.Properties;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

public class SmtpEnvioEmail implements EnvioEmail {

    private static final Logger log = LoggerFactory.getLogger(SmtpEnvioEmail.class);

    private final JavaMailSenderImpl mailSender;
    private final String remetente;
    private final String remetenteNome;

    public SmtpEnvioEmail(
            String host,
            int porta,
            String usuario,
            String senha,
            boolean starttlsObrigatorio,
            String remetente,
            String remetenteNome) {
        this.remetente = remetente.isBlank() ? usuario.strip() : remetente.strip();
        this.remetenteNome = remetenteNome.strip();

        if (host.isBlank() || this.remetente.isEmpty()) {
            this.mailSender = null;
            return;
        }

        mailSender = new JavaMailSenderImpl();
        mailSender.setHost(host.strip());
        mailSender.setPort(porta);
        mailSender.setDefaultEncoding(StandardCharsets.UTF_8.name());

        Properties props = mailSender.getJavaMailProperties();
        if (!usuario.isBlank()) {
            mailSender.setUsername(usuario.strip());
            // senha de app do google vem com espaços
            mailSender.setPassword(senha.replace(" ", ""));
            props.put("mail.smtp.auth", "true");
        }
        if (porta == 465) {
            props.put("mail.smtp.ssl.enable", "true");
        } else {
            props.put("mail.smtp.starttls.enable", "true");
            props.put("mail.smtp.starttls.required", String.valueOf(starttlsObrigatorio));
        }
        props.put("mail.smtp.connectiontimeout", "5000");
        props.put("mail.smtp.timeout", "10000");
        props.put("mail.smtp.writetimeout", "10000");
    }

    @Override
    public void enviar(String paraEmail, String paraNome, String assunto, String html, String texto) {
        if (mailSender == null) {
            log.warn("Envio de e-mail não configurado (MAIL_RELAY_URL ou MAIL_HOST no .env). E-mail para {} não enviado:\n{}", paraEmail, texto);
            return;
        }

        try {
            MimeMessage mensagem = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensagem, true, StandardCharsets.UTF_8.name());
            helper.setFrom(remetente, remetenteNome);
            helper.setTo(paraEmail);
            helper.setSubject(assunto);
            helper.setText(texto, html);
            mailSender.send(mensagem);
        } catch (MailException | MessagingException | UnsupportedEncodingException e) {
            log.error("Falha ao enviar e-mail por SMTP para {}: {}", paraEmail, e.getMessage());
        }
    }
}
