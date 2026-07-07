package com.vaultapi.backend.gateway.service;

import com.vaultapi.backend.analytics.service.UsageService;
import com.vaultapi.backend.assistant.catalog.ModelCatalog;
import com.vaultapi.backend.assistant.service.ModelRouterService;
import com.vaultapi.backend.assistant.service.PromptCompressionService;
import com.vaultapi.backend.assistant.service.TokenEstimationService;
import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.entity.ProviderKey;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.gateway.dto.ChatRequest;
import com.vaultapi.backend.gateway.dto.ChatResponse;
import com.vaultapi.backend.gateway.factory.ProviderFactory;
import com.vaultapi.backend.gateway.provider.AIProvider;
import com.vaultapi.backend.gateway.provider.ProviderResponse;
import com.vaultapi.backend.repository.ProjectRepository;
import com.vaultapi.backend.repository.ProviderKeyRepository;
import com.vaultapi.backend.security.crypto.EncryptionService;
import com.vaultapi.backend.service.CurrentUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GatewayServiceTests {

    private final ProviderFactory       providerFactory       = mock(ProviderFactory.class);
    private final ProjectRepository     projectRepository     = mock(ProjectRepository.class);
    private final ProviderKeyRepository providerKeyRepository = mock(ProviderKeyRepository.class);
    private final EncryptionService     encryptionService     = mock(EncryptionService.class);
    private final CurrentUserService    currentUserService    = mock(CurrentUserService.class);
    private final UsageService          usageService          = mock(UsageService.class);

    // Real routing/compression collaborators — they are deterministic and cheap.
    private final ModelCatalog catalog = new ModelCatalog();
    private final ModelRouterService modelRouterService =
        new ModelRouterService(catalog, new TokenEstimationService(catalog));
    private final PromptCompressionService promptCompressionService =
        new PromptCompressionService();

    private final GatewayService service = new GatewayService(
            providerFactory,
            projectRepository,
            providerKeyRepository,
            encryptionService,
            currentUserService,
            usageService,
            modelRouterService,
            promptCompressionService
    );

    private final UUID projectId = UUID.randomUUID();
    private final User owner = new User();
    private Project project;
    private final AIProvider aiProvider = mock(AIProvider.class);

    @BeforeEach
    void setUp() {
        owner.setId(UUID.randomUUID());
        project = Project.builder().owner(owner).name("test").build();
        project.setId(projectId);

        when(currentUserService.getCurrentUser()).thenReturn(owner);
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
    }

    private ProviderKey keyFor(Provider provider) {
        return ProviderKey.builder()
                .project(project)
                .provider(provider)
                .encryptedKey("encrypted")
                .build();
    }

    @Test
    void explicitProviderChatRecordsRealTokenUsage() {
        when(providerKeyRepository.findFirstByProjectAndProviderOrderByCreatedAtDesc(project, Provider.OPENAI))
                .thenReturn(Optional.of(keyFor(Provider.OPENAI)));
        when(encryptionService.decrypt("encrypted")).thenReturn("secret");
        when(providerFactory.getProvider(Provider.OPENAI)).thenReturn(aiProvider);
        when(aiProvider.chat("secret", "Hello", null))
                .thenReturn(new ProviderResponse("Hi there", 42, "gpt-4.1-mini"));

        ChatResponse response = service.chat(ChatRequest.builder()
                .projectId(projectId)
                .provider(Provider.OPENAI)
                .prompt("Hello")
                .build());

        assertThat(response.getResponse()).isEqualTo("Hi there");
        assertThat(response.getTokensUsed()).isEqualTo(42);
        assertThat(response.isAutoRouted()).isFalse();
        assertThat(response.getRoutingReason()).isNull();
        verify(usageService).save(owner, project, Provider.OPENAI, 42);
    }

    @Test
    void omittedProviderAutoRoutesAmongConfiguredKeys() {
        // Only a GROQ key is configured, so routing must land there.
        when(providerKeyRepository.findByProject(project))
                .thenReturn(List.of(keyFor(Provider.GROQ)));
        when(providerKeyRepository.findFirstByProjectAndProviderOrderByCreatedAtDesc(project, Provider.GROQ))
                .thenReturn(Optional.of(keyFor(Provider.GROQ)));
        when(encryptionService.decrypt("encrypted")).thenReturn("secret");
        when(providerFactory.getProvider(Provider.GROQ)).thenReturn(aiProvider);
        when(aiProvider.chat("secret", "What is 2+2?", null))
                .thenReturn(new ProviderResponse("4", 5, "llama-3.3-70b-versatile"));

        ChatResponse response = service.chat(ChatRequest.builder()
                .projectId(projectId)
                .prompt("What is 2+2?")
                .build());

        assertThat(response.getProvider()).isEqualTo("GROQ");
        assertThat(response.isAutoRouted()).isTrue();
        assertThat(response.getRoutingReason()).isNotBlank();
    }

    @Test
    void compressFlagShrinksPromptBeforeProviderCall() {
        when(providerKeyRepository.findFirstByProjectAndProviderOrderByCreatedAtDesc(project, Provider.OPENAI))
                .thenReturn(Optional.of(keyFor(Provider.OPENAI)));
        when(encryptionService.decrypt("encrypted")).thenReturn("secret");
        when(providerFactory.getProvider(Provider.OPENAI)).thenReturn(aiProvider);
        when(aiProvider.chat(eq("secret"), anyString(), eq(null)))
                .thenReturn(new ProviderResponse("Done", 8, "gpt-4.1-mini"));

        String verbose = "Could you please   summarize    this article?";
        ChatResponse response = service.chat(ChatRequest.builder()
                .projectId(projectId)
                .provider(Provider.OPENAI)
                .prompt(verbose)
                .compress(true)
                .build());

        assertThat(response.getPromptCharsSaved()).isGreaterThan(0);
        verify(aiProvider).chat(eq("secret"), eq("summarize this article?"), eq(null));
    }
}
