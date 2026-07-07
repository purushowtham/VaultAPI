package com.vaultapi.backend.gateway.dto;

import com.vaultapi.backend.entity.Provider;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatRequest {

    @NotNull(message = "projectId is required")
    private UUID projectId;

    /**
     * Optional. When null, the gateway auto-routes: it scores the prompt's
     * complexity and picks the most efficient model among the providers this
     * project has keys configured for.
     */
    private Provider provider;

    @NotBlank(message = "prompt is required")
    @Size(max = 10_000, message = "prompt must not exceed 10000 characters")
    private String prompt;

    /**
     * Optional model override. When null or blank the provider's default model is used.
     * Example: {@code "gpt-4o"}, {@code "gemini-2.5-pro"}, {@code "mixtral-8x7b-32768"}.
     */
    private String model;

    /**
     * Optional. When true, the prompt is compressed (meaning-preserving,
     * deterministic) before being sent to the provider to save tokens.
     */
    private Boolean compress;
}
