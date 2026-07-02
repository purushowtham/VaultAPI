package com.vaultapi.backend.controller;

import com.vaultapi.backend.security.crypto.EncryptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestController {

    private final EncryptionService encryptionService;

    @GetMapping("/encrypt")
    public String encrypt() {

        return encryptionService.encrypt("hello");

    }

    @GetMapping("/decrypt")
    public String decrypt() {

        String value =
                encryptionService.encrypt("hello");

        return encryptionService.decrypt(value);

    }

}