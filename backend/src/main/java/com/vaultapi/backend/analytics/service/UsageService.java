package com.vaultapi.backend.analytics.service;

import com.vaultapi.backend.analytics.dto.ProviderStatsResponse;
import com.vaultapi.backend.analytics.dto.UsagePointResponse;
import com.vaultapi.backend.analytics.dto.UsageSummaryResponse;
import com.vaultapi.backend.analytics.entity.UsageLog;
import com.vaultapi.backend.analytics.repository.UsageLogRepository;
import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UsageService {

    private final UsageLogRepository repository;
    private final ProjectRepository projectRepository;

    public void save(
            User user,
            Project project,
            Provider provider,
            Integer totalTokens
    ) {
        System.out.println("USAGE SERVICE CALLED");

        UsageLog log = UsageLog.builder()
                .user(user)
                .project(project)
                .provider(provider)
                .promptTokens(0)
                .completionTokens(0)
                .totalTokens(totalTokens)
                .estimatedCost(
                        estimate(
                                provider,
                                totalTokens
                        )
                )
                .build();

        repository.save(log);
        System.out.println("USAGE LOG SAVED");

    }

    public UsageSummaryResponse summary(
            UUID projectId
    ) {

        Project project =
                projectRepository
                        .findById(projectId)
                        .orElseThrow();

        List<UsageLog> logs =
                repository.findByProject(project);

        int tokens =
                logs.stream()
                        .mapToInt(
                                UsageLog::getTotalTokens
                        )
                        .sum();

        double cost =
                logs.stream()
                        .mapToDouble(
                                UsageLog::getEstimatedCost
                        )
                        .sum();

        return UsageSummaryResponse.builder()
                .requests(
                        (long) logs.size()
                )
                .tokens(tokens)
                .cost(cost)
                .build();

    }

    private Double estimate(
            Provider provider,
            Integer tokens
    ) {

        return tokens * 0.000001;

    }

    public List<ProviderStatsResponse> providers(
            UUID projectId
    ){

        Project project =
                projectRepository
                        .findById(projectId)
                        .orElseThrow();

        List<UsageLog> logs =
                repository.findByProject(project);

        return Arrays.stream(Provider.values())

                .map(provider -> {

                    List<UsageLog> filtered =

                            logs.stream()

                                    .filter(

                                            log ->

                                                    log.getProvider()

                                                            == provider

                                    )

                                    .toList();

                    return ProviderStatsResponse

                            .builder()

                            .provider(provider)

                            .requests(

                                    (long)

                                            filtered.size()

                            )

                            .tokens(

                                    filtered.stream()

                                            .mapToInt(

                                                    UsageLog

                                                            ::getTotalTokens

                                            )

                                            .sum()

                            )

                            .cost(

                                    filtered.stream()

                                            .mapToDouble(

                                                    UsageLog

                                                            ::getEstimatedCost

                                            )

                                            .sum()

                            )

                            .build();

                })

                .toList();

    }


    public UsageSummaryResponse daily(
            UUID projectId
    ){

        Project project =
                projectRepository
                        .findById(projectId)
                        .orElseThrow();

        LocalDate today =
                LocalDate.now();

        LocalDateTime start =
                today.atStartOfDay();

        LocalDateTime end =
                today.plusDays(1)
                        .atStartOfDay();

        List<UsageLog> logs =

                repository.findByProjectAndCreatedAtBetween(

                        project,

                        start,

                        end

                );

        return buildSummary(logs);

    }

    public UsageSummaryResponse weekly(
            UUID projectId
    ){

        Project project =
                projectRepository
                        .findById(projectId)
                        .orElseThrow();

        LocalDateTime start =

                LocalDate.now()

                        .minusDays(7)

                        .atStartOfDay();

        List<UsageLog> logs =

                repository

                        .findByProjectAndCreatedAtBetween(

                                project,

                                start,

                                LocalDateTime.now()

                        );

        return buildSummary(logs);

    }

    public UsageSummaryResponse monthly(
            UUID projectId
    ){

        Project project =
                projectRepository
                        .findById(projectId)
                        .orElseThrow();

        LocalDateTime start =

                LocalDate.now()

                        .minusDays(30)

                        .atStartOfDay();

        List<UsageLog> logs =

                repository

                        .findByProjectAndCreatedAtBetween(

                                project,

                                start,

                                LocalDateTime.now()

                        );

        return buildSummary(logs);

    }

    private UsageSummaryResponse buildSummary(
            List<UsageLog> logs
    ) {

        int tokens = logs.stream()
                .mapToInt(
                        UsageLog::getTotalTokens
                )
                .sum();

        double cost = logs.stream()
                .mapToDouble(
                        UsageLog::getEstimatedCost
                )
                .sum();

        return UsageSummaryResponse.builder()

                .requests(
                        (long) logs.size()
                )

                .tokens(
                        tokens
                )

                .cost(
                        cost
                )

                .build();

    }

    public List<UsagePointResponse>

    timeline(

            UUID projectId

    ){
        Project project =

                projectRepository

                        .findById(projectId)

                        .orElseThrow();

        List<UsageLog> logs =

                repository.findByProject(

                        project

                );

        return logs.stream()

                .map(log ->

                        UsagePointResponse

                                .builder()

                                .date(

                                        log

                                                .getCreatedAt()

                                                .toLocalDate()

                                                .toString()

                                )

                                .requests(1L)

                                .tokens(

                                        log.getTotalTokens()

                                )

                                .cost(

                                        log.getEstimatedCost()

                                )

                                .build()

                )

                .toList();

    }

}