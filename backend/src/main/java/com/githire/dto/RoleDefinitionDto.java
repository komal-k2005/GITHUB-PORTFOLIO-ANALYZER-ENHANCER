package com.githire.dto;

import java.util.List;

public record RoleDefinitionDto(
        String id,
        String name,
        String description,
        List<String> requiredSkills
) {}
