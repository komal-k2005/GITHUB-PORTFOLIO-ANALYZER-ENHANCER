package com.githire.dto;

import jakarta.validation.constraints.NotBlank;

public record AnalyzeRequest(
        @NotBlank(message = "GitHub username is required")
        String username,
        String compareUsername,
        String targetRole,
        String customKeywords
) {}
