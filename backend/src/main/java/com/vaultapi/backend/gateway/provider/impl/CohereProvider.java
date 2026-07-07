package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.AIProvider;
import com.vaultapi.backend.gateway.provider.ProviderResponse;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Cohere provider using the v2 Chat API.
 * Default model: {@value #DEFAULT_MODEL}.
 *
 * <p>Cohere v2 accepts an OpenAI-style {@code messages} array but returns the
 * reply under {@code message.content[0].text} and reports usage under
 * {@code usage.tokens.input_tokens} / {@code output_tokens}.
 *
 * @see <a href="https://docs.cohere.com/reference/chat">Cohere Chat API</a>
 */
@Service
public class CohereProvider implements AIProvider {

    private static final String BASE_URL      = "https://api.cohere.com/v2/chat";
    private static final String DEFAULT_MODEL = "command-r-plus";

    private final RestClient restClient = RestClient.create();

    @Override
    @SuppressWarnings("unchecked")
    public ProviderResponse chat(String apiKey, String prompt, String model) {
        String resolvedModel = (model != null && !model.isBlank()) ? model : DEFAULT_MODEL;

        Map<String, Object> body = Map.of(
            "model", resolvedModel,
            "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        Map<?, ?> response = restClient.post()
            .uri(BASE_URL)
            .header("Authorization", "Bearer " + apiKey)
            .contentType(MediaType.APPLICATION_JSON)
            .body(body)
            .retrieve()
            .body(Map.class);

        if (response == null) {
            throw new RuntimeException("Empty response from Cohere API");
        }

        // Reply: message.content[0].text
        Map<?, ?> message = (Map<?, ?>) response.get("message");
        if (message == null) {
            throw new RuntimeException("No message in Cohere response");
        }
        List<?> content = (List<?>) message.get("content");
        if (content == null || content.isEmpty()) {
            throw new RuntimeException("No content in Cohere response");
        }
        String text = (String) ((Map<?, ?>) content.get(0)).get("text");

        // Usage: usage.tokens.input_tokens + output_tokens
        int tokensUsed = Math.max(1, (prompt + text).length() / 4);
        Map<?, ?> usage = (Map<?, ?>) response.get("usage");
        if (usage != null) {
            Map<?, ?> tokens = (Map<?, ?>) usage.get("tokens");
            if (tokens != null
                    && tokens.get("input_tokens") != null
                    && tokens.get("output_tokens") != null) {
                tokensUsed = ((Number) tokens.get("input_tokens")).intValue()
                    + ((Number) tokens.get("output_tokens")).intValue();
            }
        }

        return new ProviderResponse(text, tokensUsed, resolvedModel);
    }
}
