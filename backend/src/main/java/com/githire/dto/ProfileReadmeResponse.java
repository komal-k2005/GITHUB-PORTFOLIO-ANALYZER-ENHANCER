package com.githire.dto;

import java.util.List;

public record ProfileReadmeResponse(
        String markdown,
        String suggestedBio,
        List<String> suggestedPinnedRepos,
        boolean aiPowered
) {}
