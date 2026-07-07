package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.OpenAiCompatibleProvider;
import org.springframework.stereotype.Service;

/**
 * Mistral provider using Mistral's OpenAI-compatible Chat Completions API.
 * Default model: {@value #DEFAULT_MODEL}.
 *
 * @see <a href="https://docs.mistral.ai/api/">Mistral API</a>
 */
@Service
public class MistralProvider extends OpenAiCompatibleProvider {

    private static final String BASE_URL      = "https://api.mistral.ai/v1/chat/completions";
    private static final String DEFAULT_MODEL = "mistral-large-latest";

    @Override
    protected String baseUrl() {
        return BASE_URL;
    }

    @Override
    protected String defaultModel() {
        return DEFAULT_MODEL;
    }
}
