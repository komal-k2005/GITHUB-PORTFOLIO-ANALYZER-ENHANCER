package com.githire.dto;

public record AnalysisHistoryItem(
        Long id,
        String username,
        int score,
        String targetRole,
        String analyzedAt
) {}
