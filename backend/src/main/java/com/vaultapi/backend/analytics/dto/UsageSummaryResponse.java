package com.vaultapi.backend.analytics.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UsageSummaryResponse {

    private Long requests;

    private Integer tokens;

    private Double cost;

}