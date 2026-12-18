package com.githire.dto;

import java.util.List;

public record ProfileSummary(
        ProfileUserDto user,
        int repoCount,
        int pinnedCount,
        int totalStars,
        int totalForks,
        List<LanguageStat> primaryLanguages,
        List<LanguageStat> languages,
        List<ActivityMonth> activity,
        String lastActive,
        double avgCommitsPerMonth,
        int totalCommitsLastYear,
        boolean exactDataFromGraphQl
) {}
