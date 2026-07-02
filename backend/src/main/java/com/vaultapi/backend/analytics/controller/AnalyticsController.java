package com.vaultapi.backend.analytics.controller;

import com.vaultapi.backend.analytics.dto.ProviderStatsResponse;
import com.vaultapi.backend.analytics.dto.UsagePointResponse;
import com.vaultapi.backend.analytics.dto.UsageSummaryResponse;
import com.vaultapi.backend.analytics.service.UsageService;
import com.vaultapi.backend.dto.response.ApiResponse;
import com.vaultapi.backend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final UsageService usageService;

    @GetMapping("/{projectId}")

    public ApiResponse<UsageSummaryResponse> analytics(

            @PathVariable UUID projectId

    ){

        return ResponseUtil.success(

                "Usage summary",

                usageService.summary(projectId)

        );

    }

    @GetMapping("/{projectId}/providers")

    public ApiResponse<List<ProviderStatsResponse>>

    providers(

            @PathVariable

            UUID projectId

    ){

        return ResponseUtil.success(

                "Provider analytics",

                usageService.providers(

                        projectId

                )

        );

    }

    @GetMapping("/{projectId}/daily")
    public ApiResponse<UsageSummaryResponse>
    daily(

            @PathVariable UUID projectId

    ){

        return ResponseUtil.success(

                "Daily usage",

                usageService.daily(

                        projectId

                )

        );

    }

    @GetMapping("/{projectId}/weekly")
    public ApiResponse<UsageSummaryResponse>
    weekly(

            @PathVariable UUID projectId

    ){

        return ResponseUtil.success(

                "Weekly usage",

                usageService.weekly(

                        projectId

                )

        );

    }

    @GetMapping("/{projectId}/monthly")
    public ApiResponse<UsageSummaryResponse>
    monthly(

            @PathVariable UUID projectId

    ){

        return ResponseUtil.success(

                "Monthly usage",

                usageService.monthly(

                        projectId

                )

        );

    }

    @GetMapping("/{projectId}/timeline")
    public ApiResponse<List<UsagePointResponse>>

    timeline(

            @PathVariable UUID projectId

    ){

        return ResponseUtil.success(

                "Timeline",

                usageService.timeline(

                        projectId

                )

        );

    }

}