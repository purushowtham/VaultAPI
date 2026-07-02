package com.vaultapi.backend.analytics.repository;

import com.vaultapi.backend.analytics.entity.UsageLog;
import com.vaultapi.backend.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface UsageLogRepository
        extends JpaRepository<UsageLog, UUID> {

    List<UsageLog> findByProject(Project project);

    List<UsageLog> findByProjectAndCreatedAtBetween(
            Project project,
            LocalDateTime start,
            LocalDateTime end
    );

}