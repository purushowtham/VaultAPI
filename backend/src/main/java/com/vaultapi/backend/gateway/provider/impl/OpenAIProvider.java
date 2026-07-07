package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.OpenAiCompatibleProvider;
import org.springframework.stereotype.Service;

/**
 * OpenAI provider using the Chat Completions API.
 * Default model: {@value #DEFAULT_MODEL}.
 */
@Service
public class OpenAIProvider extends OpenAiCompatibleProvider {

    private static final String BASE_URL      = "https://api.openai.com/v1/chat/completions";
    private static final String DEFAULT_MODEL = "gpt-4.1-mini";

    @Override
    protected String baseUrl() {
        return BASE_URL;
    }

    @Override
    protected String defaultModel() {
        return DEFAULT_MODEL;
    }
}
