package com.githire.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class OpenAiClientService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String model;
    private final String apiUrl;

    public OpenAiClientService(
            RestClient.Builder restClientBuilder,
            ObjectMapper objectMapper,
            @Value("${githire.openai.api-key:}") String apiKey,
            @Value("${githire.openai.model:gpt-4o-mini}") String model,
            @Value("${githire.openai.api-url:https://api.openai.com/v1/chat/completions}") String apiUrl
    ) {
        this.restClient = restClientBuilder.build();
        this.objectMapper = objectMapper;
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.model = model;
        this.apiUrl = apiUrl;
    }

    public boolean isConfigured() {
        return !apiKey.isBlank();
    }

    public Optional<String> complete(String systemPrompt, String userPrompt, boolean jsonMode, int maxTokens) {
        if (!isConfigured()) {
            return Optional.empty();
        }

        try {
            Map<String, Object> body = jsonMode
                    ? Map.of(
                            "model", model,
                            "messages", List.of(
                                    Map.of("role", "system", "content", systemPrompt),
                                    Map.of("role", "user", "content", userPrompt)
                            ),
                            "temperature", 0.6,
                            "max_tokens", maxTokens,
                            "response_format", Map.of("type", "json_object")
                    )
                    : Map.of(
                            "model", model,
                            "messages", List.of(
                                    Map.of("role", "system", "content", systemPrompt),
                                    Map.of("role", "user", "content", userPrompt)
                            ),
                            "temperature", 0.6,
                            "max_tokens", maxTokens
                    );

            JsonNode res = restClient.post()
                    .uri(apiUrl)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            if (res == null) return Optional.empty();
            String content = res.path("choices").path(0).path("message").path("content").asText("");
            if (content.isBlank()) return Optional.empty();

            return Optional.of(stripCodeFences(content));
        } catch (Exception ignored) {
            return Optional.empty();
        }
    }

    public Optional<JsonNode> completeJson(String systemPrompt, String userPrompt, int maxTokens) {
        return complete(systemPrompt, userPrompt, true, maxTokens)
                .flatMap(raw -> {
                    try {
                        return Optional.of(objectMapper.readTree(raw));
                    } catch (Exception ignored) {
                        return Optional.empty();
                    }
                });
    }

    private String stripCodeFences(String text) {
        String trimmed = text.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
        }
        return trimmed.trim();
    }
}
