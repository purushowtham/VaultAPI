package com.vaultapi.backend.gateway.factory;

import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.gateway.provider.AIProvider;
import com.vaultapi.backend.gateway.provider.impl.AnthropicProvider;
import com.vaultapi.backend.gateway.provider.impl.CohereProvider;
import com.vaultapi.backend.gateway.provider.impl.DeepSeekProvider;
import com.vaultapi.backend.gateway.provider.impl.GeminiProvider;
import com.vaultapi.backend.gateway.provider.impl.GroqProvider;
import com.vaultapi.backend.gateway.provider.impl.MistralProvider;
import com.vaultapi.backend.gateway.provider.impl.OpenAIProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Resolves the correct {@link AIProvider} implementation for a given
 * {@link Provider} enum value.
 *
 * <p>The switch is exhaustive over the {@link Provider} enum, so adding a new
 * provider constant without a corresponding case is a compile-time error.
 */
@Component
@RequiredArgsConstructor
public class ProviderFactory {

    private final OpenAIProvider    openAIProvider;
    private final GeminiProvider    geminiProvider;
    private final GroqProvider      groqProvider;
    private final AnthropicProvider anthropicProvider;
    private final MistralProvider   mistralProvider;
    private final CohereProvider    cohereProvider;
    private final DeepSeekProvider  deepSeekProvider;

    public AIProvider getProvider(Provider provider) {
        return switch (provider) {
            case OPENAI    -> openAIProvider;
            case GEMINI    -> geminiProvider;
            case GROQ      -> groqProvider;
            case ANTHROPIC -> anthropicProvider;
            case MISTRAL   -> mistralProvider;
            case COHERE    -> cohereProvider;
            case DEEPSEEK  -> deepSeekProvider;
        };
    }
}
