package com.vaultapi.backend.controller;

import com.vaultapi.backend.dto.request.CreateProjectRequest;
import com.vaultapi.backend.dto.request.UpdateProjectRequest;
import com.vaultapi.backend.dto.response.ApiResponse;
import com.vaultapi.backend.dto.response.ProjectResponse;
import com.vaultapi.backend.security.crypto.EncryptionService;
import com.vaultapi.backend.service.ProjectService;
import com.vaultapi.backend.util.ResponseUtil;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;


import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping

    public ApiResponse<ProjectResponse> create(

            @Valid

            @RequestBody

            CreateProjectRequest request

    ){

        return ResponseUtil.success(

                "Project created",

                projectService.createProject(request)

        );

    }

    @GetMapping
    public ApiResponse<List<ProjectResponse>> getProjects() {

        return ResponseUtil.success(

                "Projects fetched successfully",

                projectService.getProjects()

        );

    }

    @GetMapping("/{id}")
    public ApiResponse<ProjectResponse> getProject(

            @PathVariable UUID id

    ) {

        return ResponseUtil.success(

                "Project fetched successfully",

                projectService.getProject(id)

        );

    }

    @PutMapping("/{id}")
    public ApiResponse<ProjectResponse> update(

            @PathVariable UUID id,

            @RequestBody UpdateProjectRequest request

    ) {

        return ResponseUtil.success(

                "Project updated successfully",

                projectService.updateProject(

                        id,

                        request

                )

        );

    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> delete(

            @PathVariable UUID id

    ) {

        projectService.deleteProject(id);

        return ResponseUtil.success(

                "Project deleted successfully",

                "Deleted"

        );

    }


}