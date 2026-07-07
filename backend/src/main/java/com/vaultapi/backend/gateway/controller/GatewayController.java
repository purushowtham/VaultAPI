package com.vaultapi.backend.gateway.controller;

import com.vaultapi.backend.dto.response.ApiResponse;
import com.vaultapi.backend.gateway.dto.ChatRequest;
import com.vaultapi.backend.gateway.dto.ChatResponse;
import com.vaultapi.backend.gateway.service.GatewayService;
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
 * Internal gateway endpoint — requires JWT authentication.
 * Intended for dashboard/admin use where the caller is the project owner.
 */
@RestController
@RequestMapping("/api/gateway")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Gateway (Internal)", description = "AI proxy for authenticated dashboard users")
public class GatewayController {

    private final GatewayService gatewayService;

    @PostMapping("/chat")
    @Operation(summary = "Send a chat prompt via an owned project's provider key")
    public ApiResponse<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        return ResponseUtil.success("Gateway response", gatewayService.chat(request));
    }
}
