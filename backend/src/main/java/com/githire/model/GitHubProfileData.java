package com.githire.model;

import com.githire.dto.ActivityMonth;
import com.githire.dto.LanguageStat;
import com.githire.dto.ProfileUserDto;
import java.util.List;

public record GitHubProfileData(
        ProfileUserDto user,
        List<GitHubRepoData> repos,
        List<GitHubRepoData> pinnedRepos,
        List<LanguageStat> languages,
        List<ActivityMonth> activity,
        int totalCommitsLastYear,
        boolean exactDataFromGraphQl
) {}
