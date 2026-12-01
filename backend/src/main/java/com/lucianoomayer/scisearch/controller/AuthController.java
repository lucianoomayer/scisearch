package com.lucianoomayer.scisearch.controller;

import com.lucianoomayer.scisearch.dto.LoginRequestDTO;
import com.lucianoomayer.scisearch.dto.RegisterRequestDTO;
import com.lucianoomayer.scisearch.dto.AuthResponseDTO;
import com.lucianoomayer.scisearch.infra.exception.EmailAlreadyExistsException;
import com.lucianoomayer.scisearch.infra.exception.InvalidCredentialsException;
import com.lucianoomayer.scisearch.model.User;
import com.lucianoomayer.scisearch.repository.UserRepository;
import com.lucianoomayer.scisearch.infra.security.TokenService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@RequestBody @Valid LoginRequestDTO body){
        User user = repository.findByEmail(body.email()).orElse(null);
        if (user == null || !passwordEncoder.matches(body.password(), user.getPassword())) {
            throw new InvalidCredentialsException();
        }
        String token = tokenService.generateToken(user);
        return ResponseEntity.ok(new AuthResponseDTO(user.getName(), token));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDTO> register(@RequestBody @Valid RegisterRequestDTO body){
        if (repository.findByEmail(body.email()).isPresent()) {
            throw new EmailAlreadyExistsException();
        }
        User newUser = new User();
        newUser.setPassword(passwordEncoder.encode(body.password()));
        newUser.setEmail(body.email());
        newUser.setName(body.name());
        repository.save(newUser);

        String token = tokenService.generateToken(newUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponseDTO(newUser.getName(), token));
    }
}
