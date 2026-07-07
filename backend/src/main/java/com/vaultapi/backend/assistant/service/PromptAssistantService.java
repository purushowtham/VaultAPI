package com.vaultapi.backend.assistant.service;

import com.vaultapi.backend.assistant.catalog.ModelCatalog;
import com.vaultapi.backend.assistant.dto.ModelTokenEstimate;
import com.vaultapi.backend.assistant.dto.PromptAnalysisRequest;
import com.vaultapi.backend.assistant.dto.PromptAnalysisResponse;
import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.entity.ProviderKey;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.exception.ResourceNotFoundException;
import com.vaultapi.backend.repository.ProjectRepository;
import com.vaultapi.backend.repository.ProviderKeyRepository;
import com.vaultapi.backend.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

/**
 * The "prompt assistant" behind the dashboard chatbot: given a prompt it
 * reports estimated token usage and cost on every supported model, recommends
 * the most efficient one, and produces a meaning-preserving compressed
 * version of the prompt.
 */
@Service
@RequiredArgsConstructor
public class PromptAssistantService {

    private final ModelCatalog             modelCatalog;
    private final TokenEstimationService   tokenEstimationService;
    private final PromptCompressionService promptCompressionService;
    private final ModelRouterService       modelRouterService;
    private final ProjectRepository        projectRepository;
    private final ProviderKeyRepository    providerKeyRepository;
    private final CurrentUserService       currentUserService;

    @Transactional(readOnly = true)
    public PromptAnalysisResponse analyze(PromptAnalysisRequest request) {
        String prompt     = request.getPrompt();
        String compressed = promptCompressionService.compress(prompt);

        // Which providers does the caller's project actually have keys for?
        Set<Provider> configured = resolveConfiguredProviders(request);

        // Route among configured providers when there are any, otherwise
        // recommend across the full catalog.
        Set<Provider> candidates = configured.isEmpty()
            ? EnumSet.allOf(Provider.class)
            : configured;
        ModelRouterService.Route route = modelRouterService.route(prompt, candidates);

        List<ModelTokenEstimate> estimates = EnumSet.allOf(Provider.class).stream()
            .map(provider -> ModelTokenEstimate.builder()
                .provider(provider.name())
                .model(modelCatalog.get(provider).defaultModel())
                .estimatedTokens(tokenEstimationService.estimateTokens(prompt, provider))
                .estimatedTokensCompressed(tokenEstimationService.estimateTokens(compressed, provider))
                .estimatedCostUsd(round6(tokenEstimationService.estimateCostUsd(prompt, provider)))
                .tier(modelCatalog.get(provider).tier().name())
                .configured(configured.contains(provider))
                .build())
            .sorted(Comparator.comparingDouble(ModelTokenEstimate::getEstimatedCostUsd))
            .toList();

        int originalChars   = prompt.length();
        int compressedChars = compressed.length();
        double savedPercent = originalChars == 0 ? 0
            : round2(100.0 * (originalChars - compressedChars) / originalChars);

        return PromptAnalysisResponse.builder()
            .estimates(estimates)
            .recommendedProvider(route.provider().name())
            .recommendedModel(modelCatalog.get(route.provider()).defaultModel())
            .recommendationReason(route.reason())
            .complexity(modelRouterService.requiredTier(prompt).name())
            .compressedPrompt(compressed)
            .originalChars(originalChars)
            .compressedChars(compressedChars)
            .savedPercent(Math.max(0, savedPercent))
            .build();
    }

    // ------------------------------------------------------------------

    private Set<Provider> resolveConfiguredProviders(PromptAnalysisRequest request) {
        if (request.getProjectId() == null) {
            return Set.of();
        }
        Project project = projectRepository.findById(request.getProjectId())
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        User user = currentUserService.getCurrentUser();
        if (!project.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have access to this project");
        }

        Set<Provider> providers = EnumSet.noneOf(Provider.class);
        for (ProviderKey key : providerKeyRepository.findByProject(project)) {
            providers.add(key.getProvider());
        }
        return providers;
    }

    private double round6(double value) {
        return Math.round(value * 1_000_000.0) / 1_000_000.0;
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
