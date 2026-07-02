package com.vaultapi.backend.security.crypto;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;

@Service
public class EncryptionService {

    @Value("${vault.encryption.secret}")
    private String secret;

    private SecretKeySpec key;

    @PostConstruct
    public void init() {

        // AES requires exactly 16, 24, or 32 bytes.
        // We take the raw bytes of the secret and pad/truncate to 32 bytes.
        byte[] rawBytes = secret.getBytes(StandardCharsets.UTF_8);
        byte[] keyBytes = Arrays.copyOf(rawBytes, 32); // truncates or zero-pads to 32

        key = new SecretKeySpec(keyBytes, "AES");

    }

    public String encrypt(String value) {

        try {

            Cipher cipher = Cipher.getInstance("AES");

            cipher.init(Cipher.ENCRYPT_MODE, key);

            byte[] encrypted = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));

            return Base64.getEncoder().encodeToString(encrypted);

        } catch (Exception e) {

            throw new RuntimeException("Encryption failed: " + e.getMessage());

        }

    }

    public String decrypt(String value) {

        try {

            Cipher cipher = Cipher.getInstance("AES");

            cipher.init(Cipher.DECRYPT_MODE, key);

            byte[] decoded = Base64.getDecoder().decode(value);

            return new String(cipher.doFinal(decoded), StandardCharsets.UTF_8);

        } catch (Exception e) {

            throw new RuntimeException("Decryption failed: " + e.getMessage());

        }

    }

    public String mask(String key) {

        if (key.length() <= 8)
            return "********";

        return key.substring(0, 3)
                + "************"
                + key.substring(key.length() - 4);

    }

}