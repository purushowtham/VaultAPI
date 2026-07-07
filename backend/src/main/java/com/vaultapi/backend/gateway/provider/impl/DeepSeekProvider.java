package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.OpenAiCompatibleProvider;
import org.springframework.stereotype.Service;

/**
 * DeepSeek provider using DeepSeek's OpenAI-compatible Chat Completions API.
 * Default model: {@value #DEFAULT_MODEL}.
 *
 * @see <a href="https://api-docs.deepseek.com/">DeepSeek API</a>
 */
@Service
public class DeepSeekProvider extends OpenAiCompatibleProvider {

    private static final String BASE_URL      = "https://api.deepseek.com/chat/completions";
    private static final String DEFAULT_MODEL = "deepseek-chat";

    @Override
    protected String baseUrl() {
        return BASE_URL;
    }

    @Override
    protected String defaultModel() {
        return DEFAULT_MODEL;
    }
}
