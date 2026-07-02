package com.vaultapi.backend.analytics.dto;

import com.vaultapi.backend.entity.Provider;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProviderStatsResponse {

    private Provider provider;

    private Long requests;

    private Integer tokens;

    private Double cost;

}