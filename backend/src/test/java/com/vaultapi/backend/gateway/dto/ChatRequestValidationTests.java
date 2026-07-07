package com.vaultapi.backend.gateway.dto;

import com.vaultapi.backend.entity.Provider;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class ChatRequestValidationTests {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void rejectsMissingPrompt() {
        ChatRequest request = ChatRequest.builder()
                .projectId(UUID.randomUUID())
                .provider(Provider.OPENAI)
                .build();

        assertThat(validator.validate(request))
                .extracting(violation -> violation.getMessage())
                .containsExactly("prompt is required");
    }
}
