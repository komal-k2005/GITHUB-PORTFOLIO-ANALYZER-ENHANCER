package com.githire.dto;

import java.util.List;

public record FeedbackResult(
        boolean aiPowered,
        List<String> strengths,
        List<String> weaknesses,
        List<String> redFlags,
        List<String> improvements,
        String roadmap
) {}
