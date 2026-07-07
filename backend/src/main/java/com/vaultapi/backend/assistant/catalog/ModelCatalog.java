package com.vaultapi.backend.assistant.catalog;

import com.vaultapi.backend.entity.Provider;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.Map;

/**
 * Static registry of per-provider model characteristics used for token
 * estimation, cost comparison and routing decisions.
 *
 * <p>Prices are approximate USD per 1M tokens for each provider's default
 * model and change frequently — they are good enough for <em>relative</em>
 * comparison between providers, not for billing.
 *
 * <p>{@code charsPerToken} is a rough tokenizer density: most BPE/SentencePiece
 * tokenizers average ~4 characters per token for English prose.
 */
@Component
public class ModelCatalog {

    /** How capable a model needs to be to handle a prompt well. */
    public enum Tier { LIGHT, BALANCED, HEAVY }

    /**
     * Immutable per-provider entry.
     *
     * @param defaultModel        model used when the request has no override
     * @param inputPricePerMTok   approx USD per 1M input tokens
     * @param outputPricePerMTok  approx USD per 1M output tokens
     * @param charsPerToken       average characters per token for estimation
     * @param tier                capability tier of the default model
     */
    public record ModelInfo(
        String defaultModel,
        double inputPricePerMTok,
        double outputPricePerMTok,
        double charsPerToken,
        Tier tier
    ) {}

    private final Map<Provider, ModelInfo> catalog = new EnumMap<>(Provider.class);

    public ModelCatalog() {
        catalog.put(Provider.OPENAI,    new ModelInfo("gpt-4.1-mini",           0.40,  1.60, 4.0, Tier.BALANCED));
        catalog.put(Provider.GEMINI,    new ModelInfo("gemini-2.5-flash",       0.30,  2.50, 4.0, Tier.LIGHT));
        catalog.put(Provider.GROQ,      new ModelInfo("llama-3.3-70b-versatile", 0.59, 0.79, 3.8, Tier.LIGHT));
        catalog.put(Provider.ANTHROPIC, new ModelInfo("claude-sonnet-5",        3.00, 15.00, 3.8, Tier.HEAVY));
        catalog.put(Provider.MISTRAL,   new ModelInfo("mistral-large-latest",   2.00,  6.00, 4.0, Tier.BALANCED));
        catalog.put(Provider.COHERE,    new ModelInfo("command-r-plus",         2.50, 10.00, 4.0, Tier.BALANCED));
        catalog.put(Provider.DEEPSEEK,  new ModelInfo("deepseek-chat",          0.27,  1.10, 3.6, Tier.LIGHT));
    }

    public ModelInfo get(Provider provider) {
        ModelInfo info = catalog.get(provider);
        if (info == null) {
            throw new IllegalStateException("No catalog entry for provider " + provider);
        }
        return info;
    }

    public Map<Provider, ModelInfo> all() {
        return Map.copyOf(catalog);
    }
}
