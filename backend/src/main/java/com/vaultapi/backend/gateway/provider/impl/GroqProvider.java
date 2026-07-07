package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.OpenAiCompatibleProvider;
import org.springframework.stereotype.Service;

/**
 * Groq provider using Groq's OpenAI-compatible Chat Completions API.
 * Default model: {@value #DEFAULT_MODEL}.
 *
 * @see <a href="https://console.groq.com/docs/openai">Groq OpenAI Compatibility</a>
 */
@Service
public class GroqProvider extends OpenAiCompatibleProvider {

    private static final String BASE_URL      = "https://api.groq.com/openai/v1/chat/completions";
    private static final String DEFAULT_MODEL = "llama-3.3-70b-versatile";

    @Override
    protected String baseUrl() {
        return BASE_URL;
    }

    @Override
    protected String defaultModel() {
        return DEFAULT_MODEL;
    }
}
