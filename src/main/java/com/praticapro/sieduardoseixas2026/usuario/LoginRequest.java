package com.praticapro.sieduardoseixas2026.usuario;

import lombok.Data;

@Data
public class LoginRequest {
    private String login;
    private String senha;
}