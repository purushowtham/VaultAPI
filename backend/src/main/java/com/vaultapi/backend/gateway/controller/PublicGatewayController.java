package com.vaultapi.backend.gateway.controller;

import com.vaultapi.backend.apikey.entity.ApiKey;
import com.vaultapi.backend.apikey.service.ApiKeyService;
import com.vaultapi.backend.dto.response.ApiResponse;
import com.vaultapi.backend.gateway.dto.ChatRequest;
import com.vaultapi.backend.gateway.dto.ChatResponse;
import com.vaultapi.backend.gateway.dto.PublicChatRequest;
import com.vaultapi.backend.gateway.service.GatewayService;
import com.vaultapi.backend.ratelimit.service.RateLimitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1")
@RequiredArgsConstructor
public class PublicGatewayController {

    private final ApiKeyService apiKeyService;

    private final GatewayService gatewayService;

    private final RateLimitService rateLimitService;

    @PostMapping("/chat/completions")
    public ChatResponse chat(

            @RequestHeader(

                    "Authorization"

            )

            String header,

            @Valid
            @RequestBody
            PublicChatRequest request

    ) {

        System.out.println("INSIDE PUBLIC CHAT");

        String key =

                header.replace(

                        "Bearer ",

                        ""

                );

        rateLimitService.consume(key);

        ApiKey apiKey =

                apiKeyService.find(

                        key

                );

        rateLimitService.validate(

                apiKey

        );

        rateLimitService.increment(

                apiKey

        );

        return gatewayService.chat(

                ChatRequest.builder()

                        .projectId(
                                apiKey.getProject().getId()
                        )

                        .provider(
                                request.getProvider()
                        )

                        .prompt(
                                request.getPrompt()
                        )

                        .build(),

                apiKey

        );
    }

}

