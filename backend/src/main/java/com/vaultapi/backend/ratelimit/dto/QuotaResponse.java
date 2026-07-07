package com.vaultapi.backend.ratelimit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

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
    private LocalDate dailyResetDate;
    private LocalDate monthlyResetDate;
}
