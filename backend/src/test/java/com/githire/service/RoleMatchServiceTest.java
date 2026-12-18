package com.githire.service;

import static org.junit.jupiter.api.Assertions.*;

import com.githire.dto.LanguageStat;
import com.githire.dto.ProfileUserDto;
import com.githire.dto.RoleMatchResult;
import com.githire.model.GitHubProfileData;
import com.githire.model.GitHubRepoData;
import java.util.List;
import org.junit.jupiter.api.Test;

class RoleMatchServiceTest {

    private final RoleMatchService roleMatchService = new RoleMatchService();

    @Test
    void matchesBackendJavaSignalsAndFlagsMissingOnes() {
        GitHubRepoData repo = new GitHubRepoData(
                "orders-service",
                "https://github.com/dev/orders-service",
                "Spring Boot REST API with PostgreSQL",
                "Java",
                12,
                3,
                800,
                "2026-12-01T00:00:00Z",
                "",
                List.of("spring-boot", "rest", "postgres"),
                false,
                false,
                true,
                true,
                "# Orders API\nBuilt with Spring Boot and SQL.",
                true,
                false,
                false
        );

        GitHubProfileData profile = new GitHubProfileData(
                new ProfileUserDto("dev", "Dev", "", "Java Developer", "", "", "", 10, 5, 1, "https://github.com/dev"),
                List.of(repo),
                List.of(repo),
                List.of(new LanguageStat("Java", 10000, 100)),
                List.of(),
                0,
                false
        );

        RoleMatchResult match = roleMatchService.evaluate(profile, "backend-java", "redis");

        assertNotNull(match);
        assertTrue(match.matchedSkills().containsAll(List.of("java", "spring", "sql", "rest", "testing")));
        assertTrue(match.missingSkills().contains("docker"));
        assertTrue(match.missingSkills().contains("ci/cd"));
        assertTrue(match.missingSkills().contains("redis"));
        assertTrue(match.matchScore() > 50 && match.matchScore() < 100);
    }
}
