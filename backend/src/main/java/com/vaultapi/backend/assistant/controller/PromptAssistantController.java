package com.vaultapi.backend.assistant.controller;

import com.vaultapi.backend.assistant.dto.PromptAnalysisRequest;
import com.vaultapi.backend.assistant.dto.PromptAnalysisResponse;
import com.vaultapi.backend.assistant.service.PromptAssistantService;
import com.vaultapi.backend.dto.response.ApiResponse;
import com.vaultapi.backend.util.ResponseUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Prompt assistant endpoint backing the dashboard chatbot — requires JWT.
 */
@RestController
@RequestMapping("/api/assistant")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Prompt Assistant", description = "Token estimation, model recommendation and prompt compression")
public class PromptAssistantController {

    private final PromptAssistantService promptAssistantService;

    @PostMapping("/analyze")
    @Operation(summary = "Analyze a prompt: per-model token estimates, best model, compressed prompt")
    public ApiResponse<PromptAnalysisResponse> analyze(
        @Valid @RequestBody PromptAnalysisRequest request
    ) {
        return ResponseUtil.success("Prompt analysis", promptAssistantService.analyze(request));
    }
}
