package com.githire.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record RepoReadmeRequest(
        @NotBlank(message = "Username is required")
        String username,
        @NotBlank(message = "Repository name is required")
        String repoName,
        String description,
        String language,
        List<String> topics,
        String homepage,
        boolean hasTests,
        boolean hasCi,
        boolean hasDocker,
        boolean hasLicense
) {}
