package com.vaultapi.backend.gateway.provider;

/**
 * Wraps the raw text response from an AI provider along with
 * the actual token count reported by the provider's API.
 *
 * @param text       the model's reply text
 * @param tokensUsed total tokens consumed (prompt + completion)
 * @param model      the model identifier actually used
 */
public record ProviderResponse(String text, int tokensUsed, String model) {}
