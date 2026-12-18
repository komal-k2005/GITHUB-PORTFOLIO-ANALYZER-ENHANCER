package com.githire.service;

import static org.junit.jupiter.api.Assertions.*;

import com.githire.dto.ActivityMonth;
import com.githire.dto.LanguageStat;
import com.githire.dto.ProfileUserDto;
import com.githire.model.GitHubProfileData;
import com.githire.model.GitHubRepoData;
import java.util.List;
import org.junit.jupiter.api.Test;

class PortfolioScoringServiceTest {

    private final PortfolioScoringService scoringService = new PortfolioScoringService();

    @Test
    void scoresDetailedReadmesAndEngineeringSignalsAccurately() {
        List<GitHubRepoData> repos = List.of(
                repo("githire-api", true, true, true, true, true, 45, 10,
                        "# GitHire\n\n## Getting Started\nInstallation steps and live demo details for recruiters.".repeat(6)),
                repo("react-dashboard", true, true, false, true, true, 20, 4,
                        "# Dashboard\n\n## Setup\nInstall dependencies with npm install and run demo.".repeat(6)),
                repo("cloud-worker", true, true, true, true, true, 12, 2,
                        "# Worker\n\n## Usage\nGetting started with Docker and setup instructions.".repeat(6)),
                repo("cli-helper", true, false, false, true, true, 8, 1,
                        "# CLI\n\n## Install\nSetup guide and usage examples for developers.".repeat(6))
        );

        GitHubProfileData profile = new GitHubProfileData(
                new ProfileUserDto("devuser", "Dev User", "", "Software Engineer", "", "", "", 50, 10, 4, "https://github.com/devuser"),
                repos,
                repos,
                List.of(new LanguageStat("Java", 50000, 50), new LanguageStat("JavaScript", 30000, 30), new LanguageStat("Docker", 20000, 20)),
                List.of(
                        new ActivityMonth("Jan 2026", 15),
                        new ActivityMonth("Feb 2026", 20),
                        new ActivityMonth("Mar 2026", 22)
                ),
                57,
                true
        );

        PortfolioScoringService.ScoringResult result = scoringService.score(profile);

        assertTrue(result.breakdown().documentation() >= 85, "Documentation score should reflect actual README content");
        assertTrue(result.breakdown().codeQuality() >= 75, "Code quality should reflect tests, CI, Docker, and license");
        assertTrue(result.score() >= 75, "Well-documented active profile should be interview-ready");
        assertEquals(4, result.repoAudits().size());
        assertEquals(100, result.repoAudits().get(0).healthScore());
    }

    @Test
    void penalizesMissingReadmesAndZeroRepos() {
        GitHubProfileData emptyProfile = new GitHubProfileData(
                new ProfileUserDto("empty", "Empty", "", "", "", "", "", 0, 0, 0, "https://github.com/empty"),
                List.of(),
                List.of(),
                List.of(),
                List.of(),
                0,
                false
        );

        PortfolioScoringService.ScoringResult result = scoringService.score(emptyProfile);
        assertEquals(0, result.score());
        assertEquals("Needs Work", result.verdict().label());
    }

    private GitHubRepoData repo(
            String name,
            boolean hasTests,
            boolean hasCi,
            boolean hasDocker,
            boolean hasLicense,
            boolean pinned,
            int stars,
            int forks,
            String readme
    ) {
        return new GitHubRepoData(
                name,
                "https://github.com/devuser/" + name,
                "A full production-ready platform API service",
                "Java",
                stars,
                forks,
                1200,
                "2026-12-01T10:00:00Z",
                "https://demo.example.com",
                List.of("java", "spring-boot", "api"),
                false,
                false,
                hasLicense,
                pinned,
                readme,
                hasTests,
                hasCi,
                hasDocker
        );
    }
}
