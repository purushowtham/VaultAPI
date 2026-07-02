package com.vaultapi.backend.gateway.provider.impl;

import com.vaultapi.backend.gateway.provider.AIProvider;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class OpenAIProvider implements AIProvider {

    private final RestClient restClient =
            RestClient.create();

    @Override
    public String chat(
            String apiKey,
            String prompt
    ) {

        Map<String,Object> request = Map.of(

                "model",

                "gpt-4.1-mini",

                "messages",

                List.of(

                        Map.of(

                                "role",

                                "user",

                                "content",

                                prompt

                        )

                )

        );

        Map response =

                restClient.post()

                        .uri(

                                "https://api.openai.com/v1/chat/completions"

                        )

                        .header(

                                "Authorization",

                                "Bearer " + apiKey

                        )
                        .header("Content-Type",
                                "application/json")
                        .body(request)
                        .retrieve()
                        .body(Map.class);
        List choices = (List) response.get("choices");
        Map choice = (Map) choices.get(0);
        Map message = (Map) choice.get("message");
        return message.get("content").toString();
    }

}