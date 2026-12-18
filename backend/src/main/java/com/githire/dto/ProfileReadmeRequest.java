package com.githire.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record ProfileReadmeRequest(
        @NotBlank(message = "Username is required")
        String username,
        String displayName,
        String targetRole,
        List<String> topLanguages,
        List<String> topRepoNames
) {}
