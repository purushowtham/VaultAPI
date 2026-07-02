package com.vaultapi.backend.repository;

import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.entity.ProviderKey;
import com.vaultapi.backend.entity.Project;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProviderKeyRepository
        extends JpaRepository<ProviderKey, UUID> {

    List<ProviderKey>  findByProject(Project project);


    Optional<ProviderKey> findByProjectAndProvider(
            Project project,
            Provider provider
    );
}