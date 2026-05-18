package com.praticapro.sieduardoseixas2026.usuario;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String login;
    private String nome;
    private String perfil;
}