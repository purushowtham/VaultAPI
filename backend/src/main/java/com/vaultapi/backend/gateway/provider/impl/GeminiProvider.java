package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.AIProvider;
import com.vaultapi.backend.gateway.provider.ProviderResponse;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Google Gemini provider using the Generative Language REST API.
 * Default model: {@value #DEFAULT_MODEL}.
 *
 * <p>Token counts are taken from {@code usageMetadata.totalTokenCount}
 * in the response. The request body is built as a structured {@code Map}
 * (not string-formatted) to prevent prompt-injection via the JSON body.
 */
@Service
public class GeminiProvider implements AIProvider {

    private static final String BASE_URL      = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent";
    private static final String DEFAULT_MODEL = "gemini-2.5-flash";

    private final RestClient restClient = RestClient.create();

    @Override
    @SuppressWarnings("unchecked")
    public ProviderResponse chat(String apiKey, String prompt, String model) {
        String resolvedModel = (model != null && !model.isBlank()) ? model : DEFAULT_MODEL;
        String url = BASE_URL.formatted(resolvedModel) + "?key=" + apiKey;

        // Build request body as structured Map — no string formatting on user content
        Map<String, Object> body = Map.of(
            "contents", List.of(
                Map.of("parts", List.of(Map.of("text", prompt)))
            )
        );

        Map<?, ?> response = restClient.post()
            .uri(url)
            .contentType(MediaType.APPLICATION_JSON)
            .body(body)
            .retrieve()
            .body(Map.class);

        if (response == null) {
            throw new RuntimeException("Empty response from Gemini API");
        }

        // Extract reply text: response.candidates[0].content.parts[0].text
        List<?> candidates = (List<?>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new RuntimeException("No candidates in Gemini response");
        }
        Map<?, ?> candidate = (Map<?, ?>) candidates.get(0);
        Map<?, ?> content   = (Map<?, ?>) candidate.get("content");
        List<?> parts       = (List<?>) content.get("parts");
        String text         = (String) ((Map<?, ?>) parts.get(0)).get("text");

        // Extract token usage from usageMetadata
        Map<?, ?> usageMeta = (Map<?, ?>) response.get("usageMetadata");
        int tokensUsed = usageMeta != null && usageMeta.get("totalTokenCount") != null
            ? ((Number) usageMeta.get("totalTokenCount")).intValue()
            : estimateTokens(prompt + text);

        return new ProviderResponse(text, tokensUsed, resolvedModel);
    }

    private int estimateTokens(String text) {
        return Math.max(1, text.length() / 4);
    }
}
