package com.githire.model;

import java.util.List;

public record GitHubRepoData(
        String name,
        String htmlUrl,
        String description,
        String language,
        int stargazersCount,
        int forksCount,
        int sizeKb,
        String updatedAt,
        String homepage,
        List<String> topics,
        boolean fork,
        boolean archived,
        boolean hasLicense,
        boolean pinned,
        String readmeContent,
        boolean hasTests,
        boolean hasCi,
        boolean hasDocker
) {}
