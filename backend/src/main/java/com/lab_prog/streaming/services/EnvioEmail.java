package com.lab_prog.streaming.services;

public interface EnvioEmail {

    void enviar(String paraEmail, String paraNome, String assunto, String html, String texto);
}
