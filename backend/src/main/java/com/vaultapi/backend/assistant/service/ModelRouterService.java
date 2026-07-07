package com.vaultapi.backend.assistant.service;

import com.vaultapi.backend.assistant.catalog.ModelCatalog;
import com.vaultapi.backend.assistant.catalog.ModelCatalog.Tier;
import com.vaultapi.backend.entity.Provider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Picks the most efficient provider for a prompt.
 *
 * <p>Strategy: score the prompt's complexity to decide the minimum capability
 * {@link Tier} it needs, then among the candidate providers that meet that
 * tier choose the one with the lowest estimated cost. If no candidate meets
 * the tier, fall back to the most capable candidate available (cheapest on
 * ties). This means simple prompts land on cheap/fast models and demanding
 * prompts land on stronger ones.
 */
@Service
@RequiredArgsConstructor
public class ModelRouterService {

    /** A routing decision plus the human-readable reason for it. */
    public record Route(Provider provider, String reason) {}

    private static final Pattern CODE_HINT = Pattern.compile(
        "```|\\bstack ?trace\\b|\\bexception\\b|\\bcompile\\b");

    private static final Pattern HEAVY_KEYWORDS = Pattern.compile(
        "\\b(analy[sz]e|architect|refactor|prove|theorem|debug|optimi[sz]e"
        + "|step[- ]by[- ]step|reason|legal|medical|security|audit)\\b");

    private final ModelCatalog           modelCatalog;
    private final TokenEstimationService tokenEstimationService;

    /**
     * @param prompt     the prompt to route
     * @param candidates providers the caller can actually use (e.g. the ones
     *                   the project has keys for); must not be empty
     */
    public Route route(String prompt, Collection<Provider> candidates) {
        if (candidates == null || candidates.isEmpty()) {
            throw new IllegalArgumentException(
                "No providers available to route to — configure at least one provider key"
            );
        }

        Tier required = requiredTier(prompt);

        List<Provider> capable = candidates.stream()
            .filter(p -> modelCatalog.get(p).tier().ordinal() >= required.ordinal())
            .toList();

        if (!capable.isEmpty()) {
            Provider best = cheapest(prompt, capable);
            return new Route(best, "Prompt complexity is " + required
                + "; " + best + " is the cheapest capable provider ("
                + modelCatalog.get(best).defaultModel() + ")");
        }

        // Nothing meets the tier — take the strongest available, cheapest on ties.
        Provider best = candidates.stream()
            .max(Comparator
                .comparing((Provider p) -> modelCatalog.get(p).tier().ordinal())
                .thenComparing(p -> -tokenEstimationService.estimateCostUsd(prompt, p)))
            .orElseThrow();
        return new Route(best, "Prompt complexity is " + required
            + " but no configured provider meets it; " + best
            + " is the strongest available");
    }

    /** Minimum capability tier a prompt needs, from cheap heuristics. */
    public Tier requiredTier(String prompt) {
        if (prompt == null || prompt.isBlank()) {
            return Tier.LIGHT;
        }
        String lower = prompt.toLowerCase(Locale.ROOT);
        int score = 0;

        if (CODE_HINT.matcher(lower).find())      score += 2;
        if (HEAVY_KEYWORDS.matcher(lower).find()) score += 2;
        if (prompt.length() > 2_000)              score += 1;
        if (prompt.length() > 6_000)              score += 1;
        if (countQuestionMarks(prompt) > 2)       score += 1;

        if (score >= 4) return Tier.HEAVY;
        if (score >= 2) return Tier.BALANCED;
        return Tier.LIGHT;
    }

    private Provider cheapest(String prompt, List<Provider> providers) {
        return providers.stream()
            .min(Comparator.comparingDouble(p -> tokenEstimationService.estimateCostUsd(prompt, p)))
            .orElseThrow();
    }

    private int countQuestionMarks(String prompt) {
        int count = 0;
        for (int i = 0; i < prompt.length(); i++) {
            if (prompt.charAt(i) == '?') {
                count++;
            }
        }
        return count;
    }
}
