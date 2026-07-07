package com.vaultapi.backend.assistant.service;

import com.vaultapi.backend.assistant.catalog.ModelCatalog;
import com.vaultapi.backend.entity.Provider;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TokenEstimationServiceTests {

    private final TokenEstimationService service =
        new TokenEstimationService(new ModelCatalog());

    @Test
    void blankPromptCostsNothing() {
        assertThat(service.estimateTokens("", Provider.OPENAI)).isZero();
        assertThat(service.estimateTokens(null, Provider.OPENAI)).isZero();
    }

    @Test
    void estimateGrowsWithPromptLength() {
        int shortPrompt = service.estimateTokens("Hello world", Provider.OPENAI);
        int longPrompt  = service.estimateTokens("Hello world ".repeat(100), Provider.OPENAI);

        assertThat(shortPrompt).isGreaterThan(0);
        assertThat(longPrompt).isGreaterThan(shortPrompt * 50);
    }

    @Test
    void estimateIsRoughlyOneTokenPerFourChars() {
        String prompt = "The quick brown fox jumps over the lazy dog near the river bank.";
        int tokens = service.estimateTokens(prompt, Provider.OPENAI);

        // 65 chars / 13 words → expect mid-teens, definitely within 10–35
        assertThat(tokens).isBetween(10, 35);
    }

    @Test
    void costReflectsProviderPricing() {
        String prompt = "Summarize this paragraph ".repeat(50);
        double cheap     = service.estimateCostUsd(prompt, Provider.DEEPSEEK);
        double expensive = service.estimateCostUsd(prompt, Provider.ANTHROPIC);

        assertThat(expensive).isGreaterThan(cheap);
    }
}
