package com.vaultapi.backend.gateway.dto;

import com.vaultapi.backend.entity.Provider;
import lombok.*;

import java.util.UUID;

@Data
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatRequest {

    private UUID projectId;
    private Provider provider;
    private String prompt;

}
