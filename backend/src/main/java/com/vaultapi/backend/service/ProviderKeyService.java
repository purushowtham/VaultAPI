package com.vaultapi.backend.service;

import com.vaultapi.backend.dto.request.CreateProviderKeyRequest;
import com.vaultapi.backend.dto.request.RotateKeyRequest;
import com.vaultapi.backend.dto.response.ProviderKeyResponse;
import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.ProviderKey;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.repository.ProjectRepository;
import com.vaultapi.backend.repository.ProviderKeyRepository;
import com.vaultapi.backend.security.crypto.EncryptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProviderKeyService {

    private final ProviderKeyRepository providerKeyRepository;

    private final ProjectRepository projectRepository;

    private final CurrentUserService currentUserService;

    private final EncryptionService encryptionService;


    public ProviderKeyResponse create(
            CreateProviderKeyRequest request
    ) {

        User currentUser =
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
                .equals(currentUser.getId())) {

            throw new RuntimeException(
                    "Access denied"
            );

        }

        String encryptedKey =
                encryptionService.encrypt(
                        request.getApiKey()
                );

        String maskedKey =
                encryptionService.mask(
                        request.getApiKey()
                );

        ProviderKey providerKey =

                ProviderKey.builder()

                        .provider(
                                request.getProvider()
                        )

                        .encryptedKey(
                                encryptedKey
                        )

                        .maskedKey(
                                maskedKey
                        )

                        .project(
                                project
                        )

                        .build();

        providerKey =
                providerKeyRepository.save(
                        providerKey
                );

        return ProviderKeyResponse.builder()

                .id(
                        providerKey.getId()
                )

                .provider(
                        providerKey.getProvider()
                )

                .maskedKey(
                        providerKey.getMaskedKey()
                )

                .build();

    }

    private ProviderKeyResponse toResponse(
            ProviderKey providerKey
    ){

        return ProviderKeyResponse.builder()

                .id(providerKey.getId())

                .provider(
                        providerKey.getProvider()
                )

                .maskedKey(
                        providerKey.getMaskedKey()
                )

                .build();

    }

    public List<ProviderKeyResponse> getKeys(
            UUID projectId
    ){

        User currentUser =
                currentUserService.getCurrentUser();

        Project project =

                projectRepository

                        .findById(projectId)

                        .orElseThrow(

                                () ->

                                        new RuntimeException(

                                                "Project not found"

                                        )

                        );

        if(

                !project.getOwner()

                        .getId()

                        .equals(

                                currentUser.getId()

                        )

        ){

            throw new RuntimeException(

                    "Access denied"

            );

        }

        return providerKeyRepository

                .findByProject(project)

                .stream()

                .map(this::toResponse)

                .toList();

    }

    public void delete(UUID id){

        User currentUser =

                currentUserService

                        .getCurrentUser();

        ProviderKey providerKey =

                providerKeyRepository

                        .findById(id)

                        .orElseThrow(

                                () ->

                                        new RuntimeException(

                                                "Provider Key not found"

                                        )

                        );

        if(

                !providerKey

                        .getProject()

                        .getOwner()

                        .getId()

                        .equals(

                                currentUser.getId()

                        )

        ){

            throw new RuntimeException(

                    "Access denied"

            );

        }

        providerKeyRepository.delete(

                providerKey

        );

    }

    public ProviderKeyResponse rotate(

            UUID id,

            RotateKeyRequest request

    ){

        ProviderKey providerKey =

                providerKeyRepository
                        .findById(id)
                        .orElseThrow(
                                () -> new RuntimeException("Provider Key not found")
                        );

        User currentUser = currentUserService.getCurrentUser();

        if (!providerKey.getProject().getOwner().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Access denied");
        }

        providerKey.setEncryptedKey(

                encryptionService.encrypt(

                        request.getApiKey()

                )

        );

        providerKey.setMaskedKey(

                encryptionService.mask(

                        request.getApiKey()

                )

        );

        providerKeyRepository.save(

                providerKey

        );

        return toResponse(

                providerKey

        );

    }

}