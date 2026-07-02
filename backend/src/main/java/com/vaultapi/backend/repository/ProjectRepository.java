package com.vaultapi.backend.repository;

import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProjectRepository
        extends JpaRepository<Project, UUID> {

    List<Project> findByOwner(User owner);

}