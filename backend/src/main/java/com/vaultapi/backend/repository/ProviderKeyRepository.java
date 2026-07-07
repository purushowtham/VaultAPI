package com.vaultapi.backend.repository;

import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.entity.ProviderKey;
import com.vaultapi.backend.entity.Project;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProviderKeyRepository extends JpaRepository<ProviderKey, UUID> {

    List<ProviderKey> findByProject(Project project);

    /**
     * Returns the most recently created key for a given project + provider.
     * Using findFirst...OrderByCreatedAtDesc guards against legacy duplicate rows
     * while the @UniqueConstraint on ProviderKey prevents new ones.
     */
    Optional<ProviderKey> findFirstByProjectAndProviderOrderByCreatedAtDesc(
            Project project,
            Provider provider
    );

    /**
     * Removes any older duplicate rows, keeping only the newest one per
     * project + provider. Call this as a one-time cleanup if the DB has
     * pre-existing duplicates.
     */
    @Modifying
    @Transactional
    @Query("""
        DELETE FROM ProviderKey pk
        WHERE pk.project = :project
          AND pk.provider = :provider
          AND pk.id <> :keepId
    """)
    void deleteDuplicatesExcept(
            @Param("project")  Project  project,
            @Param("provider") Provider provider,
            @Param("keepId")   UUID     keepId
    );
}