package com.vaultapi.backend.analytics.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsagePointResponse {

    private String date;

    private Long requests;

    private Integer tokens;

    private Double cost;

}