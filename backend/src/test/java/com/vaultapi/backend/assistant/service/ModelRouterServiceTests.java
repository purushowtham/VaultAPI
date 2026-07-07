package com.vaultapi.backend.assistant.service;

import com.vaultapi.backend.assistant.catalog.ModelCatalog;
import com.vaultapi.backend.assistant.catalog.ModelCatalog.Tier;
import com.vaultapi.backend.entity.Provider;
import org.junit.jupiter.api.Test;

import java.util.EnumSet;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ModelRouterServiceTests {

    private final ModelCatalog catalog = new ModelCatalog();
    private final ModelRouterService router =
        new ModelRouterService(catalog, new TokenEstimationService(catalog));

    @Test
    void simplePromptRoutesToCheapLightProvider() {
        ModelRouterService.Route route =
            router.route("What is the capital of France?", EnumSet.allOf(Provider.class));

        assertThat(catalog.get(route.provider()).tier()).isEqualTo(Tier.LIGHT);
    }

    @Test
    void complexPromptRequiresStrongerTier() {
        String prompt = "Analyze and refactor this code step by step:\n```java\nclass A {}\n```";
        assertThat(router.requiredTier(prompt)).isIn(Tier.BALANCED, Tier.HEAVY);
    }

    @Test
    void routesOnlyAmongCandidates() {
        ModelRouterService.Route route =
            router.route("What is 2+2?", Set.of(Provider.ANTHROPIC));

        assertThat(route.provider()).isEqualTo(Provider.ANTHROPIC);
    }

    @Test
    void fallsBackToStrongestWhenNoCandidateMeetsTier() {
        String heavy = "Analyze and prove this theorem step by step. Debug it. Optimize it. "
            + "?".repeat(5) + " " + "x".repeat(7000);
        ModelRouterService.Route route = router.route(heavy, Set.of(Provider.GROQ, Provider.MISTRAL));

        assertThat(route.provider()).isEqualTo(Provider.MISTRAL);
        assertThat(route.reason()).contains("strongest");
    }

    @Test
    void rejectsEmptyCandidates() {
        assertThatThrownBy(() -> router.route("hi", Set.of()))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("provider key");
    }
}
