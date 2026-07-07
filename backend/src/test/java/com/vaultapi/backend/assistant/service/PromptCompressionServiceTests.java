package com.vaultapi.backend.assistant.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PromptCompressionServiceTests {

    private final PromptCompressionService service = new PromptCompressionService();

    @Test
    void collapsesWhitespaceAndBlankLines() {
        String result = service.compress("Hello    world.\n\n\n\nNext   line.");
        assertThat(result).isEqualTo("Hello world.\n\nNext line.");
    }

    @Test
    void removesCourtesyFillerWithoutChangingInstruction() {
        String result = service.compress("Could you please summarize this article?");
        assertThat(result.toLowerCase()).doesNotContain("could you please");
        assertThat(result.toLowerCase()).contains("summarize this article");
    }

    @Test
    void dropsExactDuplicateSentences() {
        String result = service.compress(
            "Translate this to French. Keep it formal. Translate this to French.");
        assertThat(result).isEqualTo("Translate this to French. Keep it formal.");
    }

    @Test
    void leavesCodeBlocksUntouched() {
        String code = "```java\nint  x =  1; // please keep\n```";
        String result = service.compress("Fix this please:\n" + code);
        assertThat(result).contains(code);
    }

    @Test
    void neverReturnsBlankForNonBlankInput() {
        String result = service.compress("please");
        assertThat(result).isEqualTo("please");
    }

    @Test
    void compressedOutputIsNeverLongerThanInput() {
        String prompt = "Kindly analyze   this text.   Kindly analyze   this text.";
        assertThat(service.compress(prompt).length()).isLessThanOrEqualTo(prompt.length());
    }
}
