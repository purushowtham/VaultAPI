package com.vaultapi.backend.dto.request;

import com.vaultapi.backend.entity.Provider;
import lombok.Data;

import java.util.UUID;

@Data
public class CreateProviderKeyRequest {

    private UUID projectId;

    private Provider provider;

    private String apiKey;

}