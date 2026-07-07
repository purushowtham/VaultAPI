package com.vaultapi.backend.assistant.dto;

import lombok.Builder;
import lombok.Data;

/** Per-provider token/cost estimate for one prompt. */
@Data
@Builder
public class ModelTokenEstimate {

    /** Provider enum name, e.g. {@code "OPENAI"}. */
    private String provider;

    /** The provider's default model the estimate is based on. */
    private String model;

    /** Estimated prompt tokens on this model's tokenizer. */
    private int estimatedTokens;

    /** Estimated tokens for the compressed version of the prompt. */
    private int estimatedTokensCompressed;

    /** Approx USD for a round-trip (prompt + similar-length reply). */
    private double estimatedCostUsd;

    /** Capability tier of the default model (LIGHT / BALANCED / HEAVY). */
    private String tier;

    /** True when the analysed project has a key configured for this provider. */
    private boolean configured;
}
