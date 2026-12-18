package com.githire.dto;

import java.util.List;

public record AnalysisResponse(
        String username,
        int score,
        VerdictDto verdict,
        ScoreBreakdown breakdown,
        ProfileSummary summary,
        List<RepoAuditItem> repoAudits,
        FeedbackResult aiFeedback,
        RoleMatchResult roleMatch,
        ComparisonResult comparison,
        List<AnalysisHistoryItem> history
) {}
