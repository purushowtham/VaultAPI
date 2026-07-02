package com.vaultapi.backend.security.crypto;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Service
public class EncryptionService {

    @Value("${vault.encryption.secret}")
    private String secret;

    private SecretKeySpec key;

    @PostConstruct
    public void init() {

        key = new SecretKeySpec(

                secret.getBytes(

                        StandardCharsets.UTF_8

                ),

                "AES"

        );

    }

    public String encrypt(

            String value

    ) {

        try {

            Cipher cipher =

                    Cipher.getInstance(

                            "AES"

                    );

            cipher.init(

                    Cipher.ENCRYPT_MODE,

                    key

            );

            byte[] encrypted =

                    cipher.doFinal(

                            value.getBytes()

                    );

            return Base64

                    .getEncoder()

                    .encodeToString(

                            encrypted

                    );

        }

        catch (

                Exception e

        ) {

            throw new RuntimeException(

                    "Encryption failed"

            );

        }

    }

    public String decrypt(

            String value

    ) {

        try {

            Cipher cipher =

                    Cipher.getInstance(

                            "AES"

                    );

            cipher.init(

                    Cipher.DECRYPT_MODE,

                    key

            );

            byte[] decoded =

                    Base64

                            .getDecoder()

                            .decode(

                                    value

                            );

            return new String(

                    cipher.doFinal(

                            decoded

                    )

            );

        }

        catch (

                Exception e

        ) {

            throw new RuntimeException(

                    "Decryption failed"

            );

        }

    }

    public String mask(

            String key

    ) {

        if (

                key.length()

                        <= 8

        )

            return "********";

        return

                key.substring(

                        0,

                        3

                )

                        +

                        "************"

                        +

                        key.substring(

                                key.length() - 4

                        );

    }

}