package com.githire.service;

import com.githire.dto.ComparisonResult;
import com.githire.dto.LanguageStat;
import com.githire.dto.ScoreBreakdown;
import com.githire.model.GitHubProfileData;
import com.githire.model.GitHubRepoData;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ComparisonService {

    public ComparisonResult compare(
            String primaryUsername,
            int primaryScore,
            ScoreBreakdown primaryBreakdown,
            GitHubProfileData primaryData,
            String compareUsername,
            int compareScore,
            ScoreBreakdown compareBreakdown,
            GitHubProfileData compareData
    ) {
        int primaryRepos = primaryData.repos().size();
        int compareRepos = compareData.repos().size();
        int primaryStars = primaryData.repos().stream().mapToInt(GitHubRepoData::stargazersCount).sum();
        int compareStars = compareData.repos().stream().mapToInt(GitHubRepoData::stargazersCount).sum();

        List<String> primaryLangs = primaryData.languages().stream().limit(4).map(LanguageStat::name).toList();
        List<String> compareLangs = compareData.languages().stream().limit(4).map(LanguageStat::name).toList();

        String verdictLine;
        if (primaryScore > compareScore) {
            verdictLine = "%s leads overall by %d points (%d vs %d).".formatted(
                    primaryUsername, primaryScore - compareScore, primaryScore, compareScore);
        } else if (compareScore > primaryScore) {
            verdictLine = "%s leads overall by %d points (%d vs %d).".formatted(
                    compareUsername, compareScore - primaryScore, compareScore, primaryScore);
        } else {
            verdictLine = "Both profiles are tied at %d/100 overall.".formatted(primaryScore);
        }

        String summary = "%s Repositories: %s (%d) vs %s (%d). Total Stars: %s (%d) vs %s (%d).".formatted(
                verdictLine,
                primaryUsername, primaryRepos,
                compareUsername, compareRepos,
                primaryUsername, primaryStars,
                compareUsername, compareStars
        );

        return new ComparisonResult(
                primaryUsername,
                compareUsername,
                primaryScore,
                compareScore,
                primaryBreakdown,
                compareBreakdown,
                primaryRepos,
                compareRepos,
                primaryStars,
                compareStars,
                primaryLangs,
                compareLangs,
                summary
        );
    }
}
