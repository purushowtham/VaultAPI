package com.vaultapi.backend.gateway.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ChatResponse {

    /** The provider name (e.g. {@code "OPENAI"}). */
    private String provider;

    /** The actual model identifier used (e.g. {@code "gpt-4.1-mini"}). */
    private String model;

    /** The AI-generated reply text. */
    private String response;

    /** Total tokens consumed (prompt + completion), as reported by the provider. */
    private int tokensUsed;

    /** True when the gateway picked the provider automatically. */
    private boolean autoRouted;

    /** Why the router picked this provider; null for explicit provider requests. */
    private String routingReason;

    /** Characters removed from the prompt by compression; 0 when not requested. */
    private int promptCharsSaved;
}
