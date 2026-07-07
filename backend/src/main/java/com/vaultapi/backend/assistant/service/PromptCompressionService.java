package com.vaultapi.backend.assistant.service;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Shrinks a prompt without changing its meaning, using deterministic,
 * conservative rewrites only — no LLM call, so it is free and instant:
 *
 * <ol>
 *   <li>Whitespace normalisation: collapse runs of spaces/tabs, trim line ends,
 *       collapse 3+ blank lines to one.</li>
 *   <li>Courtesy/filler removal: drop phrases that carry no instruction
 *       ("please", "could you kindly", "I would like you to", …).</li>
 *   <li>Exact-duplicate sentence removal: people often repeat the same
 *       instruction; only byte-identical (case-insensitive) sentences are
 *       dropped, so distinct content is never lost.</li>
 * </ol>
 *
 * <p>Code blocks (fenced with ```) are passed through untouched — whitespace
 * and "filler" words inside code are usually significant.
 */
@Service
public class PromptCompressionService {

    /** Filler phrases safe to delete without altering intent. Longest first. */
    private static final List<Pattern> FILLERS = List.of(
        filler("could you please"),
        filler("could you kindly"),
        filler("would you please"),
        filler("i would like you to"),
        filler("i want you to"),
        filler("i need you to"),
        filler("can you please"),
        filler("please go ahead and"),
        filler("go ahead and"),
        filler("if you don't mind"),
        filler("thanks in advance"),
        filler("thank you in advance"),
        filler("just so you know"),
        filler("for your information"),
        filler("kindly"),
        filler("please"),
        filler("basically"),
        filler("actually")
    );

    private static final Pattern CODE_FENCE     = Pattern.compile("```.*?```", Pattern.DOTALL);
    private static final Pattern SPACES         = Pattern.compile("[ \\t]+");
    private static final Pattern BLANK_RUNS     = Pattern.compile("\\n{3,}");
    private static final Pattern SENTENCE_SPLIT = Pattern.compile("(?<=[.!?])\\s+");

    /**
     * @return the compressed prompt; guaranteed non-blank — if compression
     *         would empty the prompt, the original is returned unchanged
     */
    public String compress(String prompt) {
        if (prompt == null || prompt.isBlank()) {
            return prompt;
        }

        // Protect code blocks: cut them out, compress the prose, splice back.
        // The placeholder contains no whitespace, so the whitespace and filler
        // passes cannot mangle it.
        List<String> codeBlocks = new ArrayList<>();
        Matcher fence = CODE_FENCE.matcher(prompt);
        StringBuilder withoutCode = new StringBuilder();
        while (fence.find()) {
            codeBlocks.add(fence.group());
            fence.appendReplacement(withoutCode,
                Matcher.quoteReplacement("⟦CODE" + (codeBlocks.size() - 1) + "⟧"));
        }
        fence.appendTail(withoutCode);

        String prose = withoutCode.toString();
        prose = stripFillers(prose);
        prose = dropDuplicateSentences(prose);
        prose = normaliseWhitespace(prose);

        // Splice code blocks back in.
        for (int i = 0; i < codeBlocks.size(); i++) {
            prose = prose.replace("⟦CODE" + i + "⟧", codeBlocks.get(i));
        }

        String result = prose.strip();
        return result.isBlank() ? prompt : result;
    }

    // ------------------------------------------------------------------

    private String stripFillers(String text) {
        for (Pattern filler : FILLERS) {
            text = filler.matcher(text).replaceAll(" ");
        }
        return text;
    }

    /**
     * Drops sentences that repeat earlier ones verbatim (case-insensitive).
     * Works line-by-line so paragraph breaks and list structure survive;
     * the duplicate check itself is global across the whole prompt.
     */
    private String dropDuplicateSentences(String text) {
        Set<String> seen = new LinkedHashSet<>();
        StringBuilder out = new StringBuilder();
        for (String line : text.split("\n", -1)) {
            StringBuilder kept = new StringBuilder();
            for (String sentence : SENTENCE_SPLIT.split(line)) {
                String key = sentence.strip().toLowerCase();
                if (key.isEmpty() || seen.add(key)) {
                    if (kept.length() > 0) {
                        kept.append(' ');
                    }
                    kept.append(sentence.strip());
                }
            }
            if (out.length() > 0) {
                out.append('\n');
            }
            out.append(kept);
        }
        return out.toString();
    }

    private String normaliseWhitespace(String text) {
        String collapsed = SPACES.matcher(text).replaceAll(" ");
        StringBuilder out = new StringBuilder();
        for (String line : collapsed.split("\n", -1)) {
            out.append(line.strip()).append('\n');
        }
        // Fix punctuation orphaned by filler removal, e.g. " ," or " ."
        String result = out.toString()
            .replace(" ,", ",")
            .replace(" .", ".")
            .replace(" !", "!")
            .replace(" ?", "?");
        return BLANK_RUNS.matcher(result).replaceAll("\n\n");
    }

    private static Pattern filler(String phrase) {
        return Pattern.compile("(?i)\\b" + Pattern.quote(phrase) + "\\b");
    }
}
