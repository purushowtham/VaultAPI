package com.vaultapi.backend.ratelimit.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuotaResponse {

    private Integer dailyUsed;

    private Integer dailyLimit;

    private Integer monthlyUsed;

    private Integer monthlyLimit;

}