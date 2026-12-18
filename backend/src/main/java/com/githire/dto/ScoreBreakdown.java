package com.githire.dto;

public record ScoreBreakdown(
        int documentation,
        int codeQuality,
        int activity,
        int impact,
        int technicalDepth,
        int organization
) {}
