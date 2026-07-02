package com.vaultapi.backend.gateway.factory;

import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.gateway.provider.*;

import com.vaultapi.backend.gateway.provider.impl.GeminiProvider;
import com.vaultapi.backend.gateway.provider.impl.GroqProvider;
import com.vaultapi.backend.gateway.provider.impl.OpenAIProvider;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ProviderFactory {

    private final OpenAIProvider openAIProvider;

    private final GeminiProvider geminiProvider;

    private final GroqProvider groqProvider;

    public AIProvider getProvider(
            Provider provider
    ) {

        return switch (provider) {

            case OPENAI -> openAIProvider;

            case GEMINI -> geminiProvider;

            case GROQ -> groqProvider;

            default -> throw new RuntimeException(
                    "Provider unsupported"
            );

        };

    }

}