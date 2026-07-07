package com.vaultapi.backend.gateway.provider;

import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Base class for providers that speak the OpenAI Chat Completions wire format —
 * {@code POST {baseUrl}} with a {@code Bearer} token, a {@code messages} array,
 * and a response of {@code choices[0].message.content} plus {@code usage.total_tokens}.
 *
 * <p>OpenAI, Groq, Mistral and DeepSeek are all wire-compatible, so each concrete
 * subclass only needs to supply its base URL and default model.
 */
public abstract class OpenAiCompatibleProvider implements AIProvider {

    private final RestClient restClient = RestClient.create();

    /** The full chat-completions endpoint URL for this provider. */
    protected abstract String baseUrl();

    /** The model to use when the request does not specify one. */
    protected abstract String defaultModel();

    @Override
    @SuppressWarnings("unchecked")
    public ProviderResponse chat(String apiKey, String prompt, String model) {
        String resolvedModel = (model != null && !model.isBlank()) ? model : defaultModel();

        Map<String, Object> body = Map.of(
            "model", resolvedModel,
            "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        Map<?, ?> response = restClient.post()
            .uri(baseUrl())
            .header("Authorization", "Bearer " + apiKey)
            .contentType(MediaType.APPLICATION_JSON)
            .body(body)
            .retrieve()
            .body(Map.class);

        if (response == null) {
            throw new RuntimeException("Empty response from " + providerName() + " API");
        }

        List<?> choices = (List<?>) response.get("choices");
        if (choices == null || choices.isEmpty()) {
            throw new RuntimeException("No choices in " + providerName() + " response");
        }
        Map<?, ?> choice  = (Map<?, ?>) choices.get(0);
        Map<?, ?> message = (Map<?, ?>) choice.get("message");
        String text = (String) message.get("content");

        Map<?, ?> usage = (Map<?, ?>) response.get("usage");
        int tokensUsed = usage != null && usage.get("total_tokens") != null
            ? ((Number) usage.get("total_tokens")).intValue()
            : estimateTokens(prompt + text);

        return new ProviderResponse(text, tokensUsed, resolvedModel);
    }

    /** Human-readable provider name derived from the class name, used in error messages. */
    protected String providerName() {
        return getClass().getSimpleName().replace("Provider", "");
    }

    /** Rough fallback token estimate (~4 chars/token) when the API omits usage data. */
    protected int estimateTokens(String text) {
        return Math.max(1, text.length() / 4);
    }
}
