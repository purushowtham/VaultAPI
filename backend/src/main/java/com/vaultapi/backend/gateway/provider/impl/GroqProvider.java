package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.AIProvider;
import org.springframework.stereotype.Service;

@Service
public class GroqProvider implements AIProvider {

    @Override
    public String chat(
            String apiKey,
            String prompt
    ) {

        return "Groq working";

    }

}