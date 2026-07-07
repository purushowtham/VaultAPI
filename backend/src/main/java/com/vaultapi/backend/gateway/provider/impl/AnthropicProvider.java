package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.AIProvider;
import com.vaultapi.backend.gateway.provider.ProviderResponse;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Anthropic (Claude) provider using the Messages API.
 * Default model: {@value #DEFAULT_MODEL}.
 *
 * <p>Unlike the OpenAI-compatible providers, Anthropic authenticates with an
 * {@code x-api-key} header, requires an {@code anthropic-version} header and a
 * {@code max_tokens} field, and returns the reply as a list of content blocks
 * with token usage split into {@code input_tokens} / {@code output_tokens}.
 *
 * @see <a href="https://docs.anthropic.com/en/api/messages">Anthropic Messages API</a>
 */
@Service
public class AnthropicProvider implements AIProvider {

    private static final String BASE_URL          = "https://api.anthropic.com/v1/messages";
    private static final String DEFAULT_MODEL     = "claude-sonnet-5";
    private static final String ANTHROPIC_VERSION = "2023-06-01";
    private static final int    MAX_TOKENS        = 1024;

    private final RestClient restClient = RestClient.create();

    @Override
    @SuppressWarnings("unchecked")
    public ProviderResponse chat(String apiKey, String prompt, String model) {
        String resolvedModel = (model != null && !model.isBlank()) ? model : DEFAULT_MODEL;

        Map<String, Object> body = Map.of(
            "model", resolvedModel,
            "max_tokens", MAX_TOKENS,
            "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        Map<?, ?> response = restClient.post()
            .uri(BASE_URL)
            .header("x-api-key", apiKey)
            .header("anthropic-version", ANTHROPIC_VERSION)
            .contentType(MediaType.APPLICATION_JSON)
            .body(body)
            .retrieve()
            .body(Map.class);

        if (response == null) {
            throw new RuntimeException("Empty response from Anthropic API");
        }

        // Reply is a list of content blocks; concatenate the text blocks.
        List<?> content = (List<?>) response.get("content");
        if (content == null || content.isEmpty()) {
            throw new RuntimeException("No content in Anthropic response");
        }
        StringBuilder sb = new StringBuilder();
        for (Object block : content) {
            Map<?, ?> b = (Map<?, ?>) block;
            if ("text".equals(b.get("type"))) {
                sb.append((String) b.get("text"));
            }
        }
        String text = sb.toString();

        // Usage is split into input/output token counts.
        Map<?, ?> usage = (Map<?, ?>) response.get("usage");
        int tokensUsed = usage != null
                && usage.get("input_tokens") != null
                && usage.get("output_tokens") != null
            ? ((Number) usage.get("input_tokens")).intValue()
                + ((Number) usage.get("output_tokens")).intValue()
            : Math.max(1, (prompt + text).length() / 4);

        return new ProviderResponse(text, tokensUsed, resolvedModel);
    }
}
