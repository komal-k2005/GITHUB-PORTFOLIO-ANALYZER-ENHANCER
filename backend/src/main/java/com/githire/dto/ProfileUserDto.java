package com.githire.dto;

public record ProfileUserDto(
        String login,
        String name,
        String avatarUrl,
        String bio,
        String company,
        String location,
        String blog,
        int followers,
        int following,
        int publicRepos,
        String htmlUrl
) {}
