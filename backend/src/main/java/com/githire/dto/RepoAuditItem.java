package com.githire.dto;

import java.util.List;

public record RepoAuditItem(
        String name,
        String htmlUrl,
        String description,
        String language,
        int stars,
        int forks,
        int sizeKb,
        String updatedAt,
        String homepage,
        List<String> topics,
        boolean pinned,
        boolean archived,
        boolean hasReadme,
        int readmeLength,
        boolean hasTests,
        boolean hasCi,
        boolean hasDocker,
        boolean hasLicense,
        int healthScore,
        List<String> missingSignals
) {}
