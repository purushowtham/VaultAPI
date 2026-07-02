package com.vaultapi.backend.service;

import com.vaultapi.backend.dto.request.CreateProjectRequest;
import com.vaultapi.backend.dto.request.UpdateProjectRequest;
import com.vaultapi.backend.dto.response.ProjectResponse;
import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.repository.ProjectRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;

    private final CurrentUserService currentUserService;

    public ProjectResponse createProject(

            CreateProjectRequest request

    ){

        User owner =
                currentUserService.getCurrentUser();

        Project project =

                Project.builder()

                        .name(request.getName())

                        .description(request.getDescription())

                        .owner(owner)

                        .build();

        project =

                projectRepository.save(project);

        return toResponse(project);
    }

    private ProjectResponse toResponse(Project project) {

        return ProjectResponse.builder()

                .id(project.getId())

                .name(project.getName())

                .description(project.getDescription())

                .createdAt(project.getCreatedAt())

                .build();

    }

    public List<ProjectResponse> getProjects() {

        User owner =
                currentUserService.getCurrentUser();

        return projectRepository

                .findByOwner(owner)

                .stream()

                .map(this::toResponse)

                .toList();

    }

    public ProjectResponse getProject(UUID id) {

        User currentUser =
                currentUserService.getCurrentUser();

        Project project =

                projectRepository.findById(id)

                        .orElseThrow(() ->

                                new RuntimeException(

                                        "Project not found"

                                )

                        );

        if (!project.getOwner()

                .getId()

                .equals(

                        currentUser.getId()

                )) {

            throw new RuntimeException(

                    "Access denied"

            );

        }

        return toResponse(project);

    }

    public ProjectResponse updateProject(

            UUID id,

            UpdateProjectRequest request

    ) {

        User currentUser =

                currentUserService

                        .getCurrentUser();

        Project project =

                projectRepository

                        .findById(id)

                        .orElseThrow(

                                () ->

                                        new RuntimeException(

                                                "Project not found"

                                        )

                        );

        if (!project.getOwner()

                .getId()

                .equals(

                        currentUser.getId()

                )) {

            throw new RuntimeException(

                    "Access denied"

            );

        }

        project.setName(

                request.getName()

        );

        project.setDescription(

                request.getDescription()

        );

        project =

                projectRepository.save(project);

        return toResponse(project);

    }

    public void deleteProject(UUID id){

        User currentUser =

                currentUserService

                        .getCurrentUser();

        Project project =

                projectRepository

                        .findById(id)

                        .orElseThrow(

                                () ->

                                        new RuntimeException(

                                                "Project not found"

                                        )

                        );

        if (!project.getOwner()

                .getId()

                .equals(

                        currentUser.getId()

                )) {

            throw new RuntimeException(

                    "Access denied"

            );

        }

        projectRepository.delete(project);

    }
}