package com.vaultapi.backend.assistant.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PromptAnalysisRequest {

    @NotBlank(message = "prompt is required")
    @Size(max = 50_000, message = "prompt must not exceed 50000 characters")
    private String prompt;

    /**
     * Optional. When given, the response marks which providers this project
     * actually has keys for, and the recommendation is restricted to those.
     */
    private UUID projectId;
}
