package com.githire.dto;

import java.util.List;

public record ComparisonResult(
        String primaryUsername,
        String compareUsername,
        int primaryScore,
        int compareScore,
        ScoreBreakdown primaryBreakdown,
        ScoreBreakdown compareBreakdown,
        int primaryRepoCount,
        int compareRepoCount,
        int primaryTotalStars,
        int compareTotalStars,
        List<String> primaryTopLanguages,
        List<String> compareTopLanguages,
        String summary
) {}
