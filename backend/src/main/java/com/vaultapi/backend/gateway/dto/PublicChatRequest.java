package com.vaultapi.backend.gateway.dto;

import com.vaultapi.backend.entity.Provider;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PublicChatRequest {

    @NotNull
    private Provider provider;

    @NotBlank
    @Size(max = 10000)
    private String prompt;

}