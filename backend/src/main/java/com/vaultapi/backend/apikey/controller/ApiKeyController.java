package com.vaultapi.backend.apikey.controller;

import com.vaultapi.backend.apikey.dto.ApiKeyResponse;
import com.vaultapi.backend.apikey.service.ApiKeyService;
import com.vaultapi.backend.dto.response.ApiResponse;
import com.vaultapi.backend.ratelimit.dto.QuotaResponse;
import com.vaultapi.backend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/keys")
@RequiredArgsConstructor
public class ApiKeyController {

    private final ApiKeyService service;

    @PostMapping("/{projectId}")

    public ApiResponse<ApiKeyResponse>

    create(

            @PathVariable

            UUID projectId

    ) {

        return ResponseUtil.success(

                "Key generated",

                service.create(

                        projectId

                )

        );

    }

    @GetMapping

    public ApiResponse<List<ApiKeyResponse>>

    all(){

        return ResponseUtil.success(

                "Keys fetched",

                service.all()

        );

    }

    @PutMapping("/{id}/revoke")

    public ApiResponse<String>

    revoke(

            @PathVariable UUID id

    ){

        service.revoke(

                id

        );

        return ResponseUtil.success(

                "Key revoked",

                "Done"

        );

    }

    @DeleteMapping("/{id}")

    public ApiResponse<String>

    delete(

            @PathVariable UUID id

    ){

        service.delete(

                id

        );

        return ResponseUtil.success(

                "Deleted",

                "Done"

        );

    }

    @GetMapping("/{id}/quota")

    public ApiResponse<QuotaResponse>

    quota(

            @PathVariable

            UUID id

    ){

        return ResponseUtil.success(

                "Quota",

                service.quota(

                        id

                )

        );

    }

}