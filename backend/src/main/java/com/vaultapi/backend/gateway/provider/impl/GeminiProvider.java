package com.vaultapi.backend.gateway.provider.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vaultapi.backend.gateway.provider.AIProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service("GEMINI")
@RequiredArgsConstructor
public class GeminiProvider implements AIProvider {

    private final RestTemplate restTemplate =
            new RestTemplate();

    private final ObjectMapper objectMapper =
            new ObjectMapper();



    @Override
    public String chat(
            String apiKey,
            String prompt
    ) {

        try {

            String url =
                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="
                            + apiKey;

            String body = """
                    {
                      "contents": [
                        {
                          "parts": [
                            {
                              "text": "%s"
                            }
                          ]
                        }
                      ]
                    }
                    """.formatted(prompt);

            HttpHeaders headers =
                    new HttpHeaders();

            headers.setContentType(
                    MediaType.APPLICATION_JSON
            );

            HttpEntity<String> request =
                    new HttpEntity<>(
                            body,
                            headers
                    );

            ResponseEntity<String> response =
                    restTemplate.exchange(

                            url,

                            HttpMethod.POST,

                            request,

                            String.class

                    );

            JsonNode root =
                    objectMapper.readTree(

                            response.getBody()

                    );

            return root

                    .path("candidates")

                    .get(0)

                    .path("content")

                    .path("parts")

                    .get(0)

                    .path("text")

                    .asText();

        }

        catch (Exception ex) {

            throw new RuntimeException(

                    ex.getMessage()

            );

        }

    }

}