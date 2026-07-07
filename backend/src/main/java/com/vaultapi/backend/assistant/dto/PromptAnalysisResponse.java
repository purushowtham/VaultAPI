package com.vaultapi.backend.assistant.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

/**
 * Full analysis of a prompt: what it costs on every model, which model to
 * use, and a smaller rewrite of the prompt with identical meaning.
 */
@Data
@Builder
public class PromptAnalysisResponse {

    /** One entry per supported provider, cheapest first. */
    private List<ModelTokenEstimate> estimates;

    /** Provider the router would pick, e.g. {@code "GROQ"}. */
    private String recommendedProvider;

    /** Default model of the recommended provider. */
    private String recommendedModel;

    /** Why the router picked it. */
    private String recommendationReason;

    /** Complexity tier the prompt was scored at. */
    private String complexity;

    // ---- compression ------------------------------------------------

    /** Meaning-preserving smaller version of the prompt. */
    private String compressedPrompt;

    private int originalChars;
    private int compressedChars;

    /** Percent of characters removed by compression (0 when nothing saved). */
    private double savedPercent;
}
