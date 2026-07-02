package com.vaultapi.backend.gateway.controller;

import com.vaultapi.backend.apikey.entity.ApiKey;
import com.vaultapi.backend.dto.response.ApiResponse;
import com.vaultapi.backend.gateway.dto.ChatRequest;
import com.vaultapi.backend.gateway.dto.ChatResponse;
import com.vaultapi.backend.gateway.service.GatewayService;
import com.vaultapi.backend.util.ResponseUtil;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/gateway")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class GatewayController {

    private final GatewayService gatewayService;
    private ApiKey apiKey;

    @PostMapping("/chat")
    public ApiResponse<ChatResponse> chat(

            @RequestBody

            ChatRequest request

    ) {

        return ResponseUtil.success(

                "Gateway response",

                gatewayService.chat(

                        request,
                        apiKey

                )

        );

    }

}