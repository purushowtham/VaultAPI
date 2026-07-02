package com.vaultapi.backend.dto.response;

import com.vaultapi.backend.entity.Provider;
import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
public class ProviderKeyResponse {

    private UUID id;

    private Provider provider;

    private String maskedKey;

}