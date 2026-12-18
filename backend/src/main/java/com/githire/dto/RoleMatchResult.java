package com.githire.dto;

import java.util.List;

public record RoleMatchResult(
        String roleId,
        String roleName,
        int matchScore,
        List<String> matchedSkills,
        List<String> missingSkills,
        List<String> recommendations
) {}
