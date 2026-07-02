package com.vaultapi.backend.gateway.service;

import com.vaultapi.backend.analytics.service.UsageService;
import com.vaultapi.backend.apikey.entity.ApiKey;
import com.vaultapi.backend.entity.*;
import com.vaultapi.backend.gateway.dto.ChatRequest;
import com.vaultapi.backend.gateway.dto.ChatResponse;
import com.vaultapi.backend.gateway.factory.ProviderFactory;
import com.vaultapi.backend.gateway.provider.AIProvider;
import com.vaultapi.backend.ratelimit.service.RateLimitService;
import com.vaultapi.backend.repository.ProjectRepository;
import com.vaultapi.backend.repository.ProviderKeyRepository;
import com.vaultapi.backend.security.crypto.EncryptionService;
import com.vaultapi.backend.service.CurrentUserService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GatewayService {

    private final ProviderFactory providerFactory;

    private final ProjectRepository projectRepository;

    private final ProviderKeyRepository providerKeyRepository;

    private final EncryptionService encryptionService;

    private final CurrentUserService currentUserService;

    private final UsageService usageService;

    private final RateLimitService rateLimitService;

    private ProviderKey getProviderKey(
            Project project,
            Provider provider
    ) {

        return providerKeyRepository

                .findByProjectAndProvider(

                        project,

                        provider

                )

                .orElseThrow(

                        () -> new RuntimeException(

                                "Provider key not found"

                        )

                );

    }

    public ChatResponse chat(
            ChatRequest request,
            ApiKey apiKey
    ) {

        Project project =
                getOwnedProject(request);

        ProviderKey providerKey =
                getProviderKey(

                        project,

                        request.getProvider()

                );

        String secret =
                encryptionService.decrypt(

                        providerKey.getEncryptedKey()

                );

        AIProvider provider =
                providerFactory.getProvider(

                        request.getProvider()

                );

        String answer =
                provider.chat(

                        secret,

                        request.getPrompt()

                );

        int tokens =
                answer.length() / 4;

        usageService.save(

                currentUserService.getCurrentUser(),

                project,

                request.getProvider(),

                tokens

        );

        return ChatResponse.builder()

                .provider(

                        request.getProvider()
                                .name()

                )

                .response(answer)

                .build();

    }

    private Project getOwnedProject(
            ChatRequest request
    ) {

        User user =
                currentUserService.getCurrentUser();

        Project project =
                projectRepository.findById(
                                request.getProjectId()
                        )
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Project not found"
                                )
                        );

        if (!project.getOwner()
                .getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "Access denied"
            );

        }

        return project;

    }





}