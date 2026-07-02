package com.vaultapi.backend.apikey.service;

import com.vaultapi.backend.apikey.dto.ApiKeyResponse;
import com.vaultapi.backend.apikey.entity.ApiKey;
import com.vaultapi.backend.apikey.repository.ApiKeyRepository;
import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.ratelimit.dto.QuotaResponse;
import com.vaultapi.backend.repository.ProjectRepository;
import com.vaultapi.backend.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApiKeyService {

    private final ApiKeyRepository repository;
    private final ProjectRepository projectRepository;
    private final CurrentUserService currentUserService;

    public ApiKeyResponse create(
            UUID projectId
    ) {

        User user =
                currentUserService
                        .getCurrentUser();

        Project project =
                projectRepository
                        .findById(projectId)
                        .orElseThrow();

        ApiKey apiKey =

                ApiKey.builder()

                        .user(user)

                        .project(project)

                        .active(true)

                        .keyValue(

                                generate()

                        )

                        .build();

        apiKey =
                repository.save(apiKey);

        return ApiKeyResponse.builder()

                .id(
                        apiKey.getId()
                )

                .key(
                        apiKey.getKeyValue()
                )

                .build();

    }

    private String generate() {

        return

                "vk_live_"

                        +

                        UUID.randomUUID()

                                .toString()

                                .replace(

                                        "-",

                                        ""

                                );

    }

    public List<ApiKeyResponse> all(){

        User user =

                currentUserService

                        .getCurrentUser();

        return repository

                .findByUser(

                        user

                )

                .stream()

                .map(

                        key ->

                                ApiKeyResponse

                                        .builder()

                                        .id(

                                                key.getId()

                                        )

                                        .key(

                                                key.getKeyValue()

                                        )

                                        .active(

                                                key.getActive()

                                        )

                                        .build()

                )

                .toList();

    }

    public void revoke(

            UUID id

    ){

        ApiKey key =

                repository

                        .findById(

                                id

                        )

                        .orElseThrow();

        key.setActive(

                false

        );

        repository.save(

                key

        );

    }

    public void delete(

            UUID id

    ){

        repository.deleteById(

                id

        );

    }

    public ApiKey find(
            String key
    ){

        return repository

                .findByKeyValue(

                        key

                )

                .orElseThrow(

                        () -> new RuntimeException(

                                "Invalid API key"

                        )

                );

    }

    public QuotaResponse quota(

            UUID id

    ){

        ApiKey key =

                repository.findById(

                                id

                        )

                        .orElseThrow();

        return QuotaResponse

                .builder()

                .dailyUsed(

                        key.getRequestsToday()

                )

                .dailyLimit(

                        key.getDailyLimit()

                )

                .monthlyUsed(

                        key.getRequestsMonth()

                )

                .monthlyLimit(

                        key.getMonthlyLimit()

                )

                .build();

    }



}