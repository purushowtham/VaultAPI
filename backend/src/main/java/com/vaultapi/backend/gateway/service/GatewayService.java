package com.vaultapi.backend.gateway.service;

import com.vaultapi.backend.analytics.service.UsageService;
import com.vaultapi.backend.assistant.service.ModelRouterService;
import com.vaultapi.backend.assistant.service.PromptCompressionService;
import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.entity.ProviderKey;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.exception.ResourceNotFoundException;
import com.vaultapi.backend.gateway.dto.ChatRequest;
import com.vaultapi.backend.gateway.dto.ChatResponse;
import com.vaultapi.backend.gateway.factory.ProviderFactory;
import com.vaultapi.backend.gateway.provider.AIProvider;
import com.vaultapi.backend.gateway.provider.ProviderResponse;
import com.vaultapi.backend.repository.ProjectRepository;
import com.vaultapi.backend.repository.ProviderKeyRepository;
import com.vaultapi.backend.security.crypto.EncryptionService;
import com.vaultapi.backend.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.Set;

/**
 * Core gateway service that orchestrates AI provider calls.
 *
 * <p>The single entry-point {@link #chat(ChatRequest)} is authenticated via JWT
 * (project owner only). Two optional behaviours:
 * <ul>
 *   <li><b>Auto-routing</b> — when {@code provider} is omitted, the prompt is
 *       scored for complexity and routed to the most efficient model among the
 *       providers the project has keys for. Any {@code model} override is
 *       ignored in this mode, since model names are provider-specific.</li>
 *   <li><b>Compression</b> — when {@code compress} is true, the prompt is
 *       shrunk (meaning-preserving) before the provider call.</li>
 * </ul>
 */
@Service
@RequiredArgsConstructor
public class GatewayService {

    private final ProviderFactory          providerFactory;
    private final ProjectRepository        projectRepository;
    private final ProviderKeyRepository    providerKeyRepository;
    private final EncryptionService        encryptionService;
    private final CurrentUserService       currentUserService;
    private final UsageService             usageService;
    private final ModelRouterService       modelRouterService;
    private final PromptCompressionService promptCompressionService;

    /**
     * Handles a chat request from an authenticated dashboard user.
     * The caller must be the project owner.
     */
    @Transactional
    public ChatResponse chat(ChatRequest request) {
        User    user    = currentUserService.getCurrentUser();
        Project project = resolveOwnedProject(request.getProjectId(), user);
        return executeChat(request, project, user);
    }

    // ------------------------------------------------------------------
    // Private helpers
    // ------------------------------------------------------------------

    private ChatResponse executeChat(ChatRequest request, Project project, User user) {
        // 1. Optional prompt compression
        String prompt  = request.getPrompt();
        int charsSaved = 0;
        if (Boolean.TRUE.equals(request.getCompress())) {
            String compressed = promptCompressionService.compress(prompt);
            charsSaved = prompt.length() - compressed.length();
            prompt = compressed;
        }

        // 2. Resolve the provider: explicit, or auto-routed among configured keys
        Provider provider      = request.getProvider();
        String routingReason   = null;
        String modelOverride   = request.getModel();
        if (provider == null) {
            ModelRouterService.Route route =
                modelRouterService.route(prompt, configuredProviders(project));
            provider      = route.provider();
            routingReason = route.reason();
            modelOverride = null; // model names are provider-specific
        }

        // 3. Resolve and decrypt the provider key for this project
        ProviderKey providerKey = resolveProviderKey(project, provider);
        String decryptedKey     = encryptionService.decrypt(providerKey.getEncryptedKey());

        // 4. Call the AI provider
        AIProvider aiProvider     = providerFactory.getProvider(provider);
        ProviderResponse result   = aiProvider.chat(decryptedKey, prompt, modelOverride);

        // 5. Persist usage analytics with real token count
        usageService.save(user, project, provider, result.tokensUsed());

        // 6. Build response
        return ChatResponse.builder()
            .provider(provider.name())
            .model(result.model())
            .response(result.text())
            .tokensUsed(result.tokensUsed())
            .autoRouted(routingReason != null)
            .routingReason(routingReason)
            .promptCharsSaved(charsSaved)
            .build();
    }

    private Set<Provider> configuredProviders(Project project) {
        Set<Provider> providers = EnumSet.noneOf(Provider.class);
        for (ProviderKey key : providerKeyRepository.findByProject(project)) {
            providers.add(key.getProvider());
        }
        return providers;
    }

    private ProviderKey resolveProviderKey(Project project, Provider provider) {
        return providerKeyRepository
            .findFirstByProjectAndProviderOrderByCreatedAtDesc(project, provider)
            .orElseThrow(() -> new ResourceNotFoundException(
                "No " + provider.name() + " key configured for project '" + project.getName() + "'"
            ));
    }

    private Project resolveOwnedProject(java.util.UUID projectId, User user) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        if (!project.getOwner().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                "You do not have access to this project"
            );
        }
        return project;
    }
}
