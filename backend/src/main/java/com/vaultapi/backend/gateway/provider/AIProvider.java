package com.vaultapi.backend.gateway.provider;

/**
 * Strategy interface for AI provider integrations.
 *
 * <p>Each provider implementation must be registered as a Spring bean
 * and injected via {@link com.vaultapi.backend.gateway.factory.ProviderFactory}.
 *
 * @see ProviderResponse
 */
public interface AIProvider {

    /**
     * Sends a chat completion request to the underlying AI provider.
     *
     * @param apiKey  the decrypted provider API key
     * @param prompt  the user's prompt text
     * @param model   the model identifier to use; pass {@code null} to use
     *                the provider's default model
     * @return a {@link ProviderResponse} containing the reply text,
     *         total tokens consumed, and model used
     */
    ProviderResponse chat(String apiKey, String prompt, String model);
}
