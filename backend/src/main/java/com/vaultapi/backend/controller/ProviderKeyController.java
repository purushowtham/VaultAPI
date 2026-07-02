package com.vaultapi.backend.controller;

import com.vaultapi.backend.dto.request.CreateProviderKeyRequest;
import com.vaultapi.backend.dto.request.RotateKeyRequest;
import com.vaultapi.backend.dto.response.ApiResponse;
import com.vaultapi.backend.dto.response.ProviderKeyResponse;
import com.vaultapi.backend.service.ProviderKeyService;
import com.vaultapi.backend.util.ResponseUtil;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/provider-keys")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ProviderKeyController {

    private final ProviderKeyService providerKeyService;


    @PostMapping
    public ApiResponse<ProviderKeyResponse> create(

            @RequestBody
            CreateProviderKeyRequest request

    ) {

        return ResponseUtil.success(

                "Provider key created",

                providerKeyService.create(
                        request
                )

        );

    }

    @GetMapping("/project/{projectId}")

    public ApiResponse<List<ProviderKeyResponse>>

    getKeys(

            @PathVariable UUID projectId

    ){

        return ResponseUtil.success(

                "Keys fetched successfully",

                providerKeyService.getKeys(

                        projectId

                )

        );

    }

    @DeleteMapping("/{id}")

    public ApiResponse<String>

    delete(

            @PathVariable UUID id

    ){

        providerKeyService.delete(id);

        return ResponseUtil.success(

                "Provider key deleted",

                "Deleted"

        );

    }

    @PutMapping("/{id}/rotate")

    public ApiResponse<ProviderKeyResponse>

    rotate(

            @PathVariable UUID id,

            @RequestBody RotateKeyRequest request

    ){

        return ResponseUtil.success(

                "Key rotated",

                providerKeyService.rotate(

                        id,

                        request

                )

        );

    }

}