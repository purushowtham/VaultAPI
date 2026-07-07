package com.vaultapi.backend.assistant.service;

import com.vaultapi.backend.assistant.catalog.ModelCatalog;
import com.vaultapi.backend.entity.Provider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * Estimates how many tokens a prompt will consume per provider.
 *
 * <p>Real tokenizers differ per provider, so this blends two heuristics that
 * bracket typical BPE behaviour and takes the larger (tokenizers rarely do
 * better than both):
 * <ul>
 *   <li>character-based: {@code chars / charsPerToken} (per-provider density)</li>
 *   <li>word-based: {@code words * 4/3} (~0.75 words per token)</li>
 * </ul>
 * Estimates are for comparison and budgeting, not billing.
 */
@Service
@RequiredArgsConstructor
public class TokenEstimationService {

    private final ModelCatalog modelCatalog;

    /** Estimated tokens the prompt consumes on the given provider's default model. */
    public int estimateTokens(String prompt, Provider provider) {
        if (prompt == null || prompt.isBlank()) {
            return 0;
        }
        double charsPerToken = modelCatalog.get(provider).charsPerToken();

        int charBased = (int) Math.ceil(prompt.length() / charsPerToken);
        int wordBased = (int) Math.ceil(countWords(prompt) * 4.0 / 3.0);

        return Math.max(1, Math.max(charBased, wordBased));
    }

    /**
     * Estimated USD cost of sending this prompt to the provider's default model,
     * assuming the reply is roughly as long as the prompt.
     */
    public double estimateCostUsd(String prompt, Provider provider) {
        ModelCatalog.ModelInfo info = modelCatalog.get(provider);
        int tokens = estimateTokens(prompt, provider);

        double inputCost  = tokens * info.inputPricePerMTok()  / 1_000_000.0;
        double outputCost = tokens * info.outputPricePerMTok() / 1_000_000.0;
        return inputCost + outputCost;
    }

    private int countWords(String text) {
        int words = 0;
        boolean inWord = false;
        for (int i = 0; i < text.length(); i++) {
            boolean ws = Character.isWhitespace(text.charAt(i));
            if (!ws && !inWord) {
                words++;
            }
            inWord = !ws;
        }
        return words;
    }
}
