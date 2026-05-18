package com.praticapro.sieduardoseixas2026.usuario;

import com.praticapro.sieduardoseixas2026.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(req.getLogin(), req.getSenha())
            );

            Usuario usuario = usuarioRepository.findByLogin(req.getLogin())
                    .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

            String token = jwtUtil.gerarToken(usuario.getLogin(), usuario.getPerfil());

            usuario.setUltimoAcesso(LocalDateTime.now());
            usuarioRepository.save(usuario);

            return ResponseEntity.ok(new LoginResponse(
                    token,
                    usuario.getLogin(),
                    usuario.getNome(),
                    usuario.getPerfil()
            ));
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(401).body("Login ou senha inválidos");
        } catch (Exception e) {
            return ResponseEntity.status(401).body("Erro na autenticação: " + e.getMessage());
        }
    }
}