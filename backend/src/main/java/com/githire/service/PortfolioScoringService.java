package com.githire.service;

import com.githire.dto.ActivityMonth;
import com.githire.dto.LanguageStat;
import com.githire.dto.RepoAuditItem;
import com.githire.dto.ScoreBreakdown;
import com.githire.dto.VerdictDto;
import com.githire.model.GitHubProfileData;
import com.githire.model.GitHubRepoData;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class PortfolioScoringService {

    public ScoringResult score(GitHubProfileData profile) {
        List<GitHubRepoData> repos = profile.repos() != null ? profile.repos() : List.of();
        List<LanguageStat> languages = profile.languages() != null ? profile.languages() : List.of();
        List<ActivityMonth> activity = profile.activity() != null ? profile.activity() : List.of();
        List<GitHubRepoData> pinnedRepos = profile.pinnedRepos() != null ? profile.pinnedRepos() : List.of();

        double docScore = calculateDocumentationScore(repos);
        double codeScore = calculateCodeQualityScore(repos, languages);
        double activityScore = calculateActivityScore(activity);
        double impactScore = calculateImpactScore(repos);
        double depthScore = calculateTechnicalDepthScore(repos);
        double orgScore = calculateOrganizationScore(repos, pinnedRepos);

        double weightedTotal =
                docScore * 0.20
                        + codeScore * 0.20
                        + activityScore * 0.15
                        + impactScore * 0.15
                        + depthScore * 0.15
                        + orgScore * 0.15;

        int overall = (int) Math.min(100, Math.max(0, Math.round(weightedTotal)));
        ScoreBreakdown breakdown = new ScoreBreakdown(
                (int) Math.round(docScore),
                (int) Math.round(codeScore),
                (int) Math.round(activityScore),
                (int) Math.round(impactScore),
                (int) Math.round(depthScore),
                (int) Math.round(orgScore)
        );

        List<RepoAuditItem> repoAudits = buildRepoAudits(repos);
        return new ScoringResult(overall, breakdown, buildVerdict(overall), repoAudits);
    }

    public VerdictDto buildVerdict(int score) {
        if (score >= 90) {
            return new VerdictDto(
                    "Top 1% Profile",
                    "Exceptional portfolio. Recruiter-ready with strong documentation, impact, and engineering depth.",
                    "Elite"
            );
        }
        if (score >= 75) {
            return new VerdictDto(
                    "Interview Ready",
                    "Strong portfolio with solid engineering practices and clear project presentation.",
                    "Strong"
            );
        }
        if (score >= 55) {
            return new VerdictDto(
                    "Improving",
                    "Good foundation, but needs stronger documentation, tests/CI, or consistency to stand out.",
                    "Developing"
            );
        }
        return new VerdictDto(
                "Needs Work",
                "Profile needs significant polish. Focus on READMEs, real-world projects, and steady commit activity.",
                "Needs Work"
        );
    }

    private double calculateDocumentationScore(List<GitHubRepoData> repos) {
        if (repos.isEmpty()) return 0;

        // Evaluate top 10 most recent original repos for realistic documentation quality
        List<GitHubRepoData> evaluated = repos.stream().limit(10).toList();
        double total = 0;

        for (GitHubRepoData repo : evaluated) {
            double repoScore = 0;
            String readme = repo.readmeContent();

            if (readme != null && readme.length() > 300) {
                repoScore += 40;
            } else if (readme != null && !readme.isBlank()) {
                repoScore += 20;
            }

            if (repo.description() != null && repo.description().trim().length() > 20) {
                repoScore += 30;
            } else if (repo.description() != null && !repo.description().isBlank()) {
                repoScore += 15;
            }

            String readmeLower = readme != null ? readme.toLowerCase(Locale.ROOT) : "";
            if (readmeLower.contains("install")
                    || readmeLower.contains("setup")
                    || readmeLower.contains("getting started")
                    || readmeLower.contains("usage")
                    || readmeLower.contains("screenshot")
                    || readmeLower.contains("demo")
                    || (repo.homepage() != null && !repo.homepage().isBlank())) {
                repoScore += 30;
            }

            total += Math.min(100, repoScore);
        }

        double avg = total / evaluated.size();
        double volumeFactor = Math.min(1.0, repos.size() / 4.0);
        return Math.min(100, avg * (0.4 + 0.6 * volumeFactor));
    }

    private double calculateCodeQualityScore(List<GitHubRepoData> repos, List<LanguageStat> languages) {
        if (repos.isEmpty()) return 0;

        List<GitHubRepoData> evaluated = repos.stream().limit(10).toList();
        double total = 0;

        for (GitHubRepoData repo : evaluated) {
            double repoScore = 0;

            if (repo.sizeKb() > 500) {
                repoScore += 25;
            } else if (repo.sizeKb() > 50) {
                repoScore += 15;
            }

            if (languages.size() >= 5) {
                repoScore += 20;
            } else if (languages.size() >= 3) {
                repoScore += 14;
            } else if (!languages.isEmpty()) {
                repoScore += 8;
            }

            if (repo.hasTests()) repoScore += 20;
            if (repo.hasCi()) repoScore += 15;
            if (repo.hasDocker()) repoScore += 10;
            if (repo.hasLicense()) repoScore += 10;

            total += Math.min(100, repoScore);
        }

        return total / evaluated.size();
    }

    private double calculateActivityScore(List<ActivityMonth> activity) {
        if (activity.isEmpty()) return 0;

        double score = 0;
        long activeMonths = activity.stream().filter(m -> m.commits() > 0).count();
        double consistencyRatio = activeMonths / (double) activity.size();
        score += consistencyRatio * 50.0;

        double avgCommits = activity.stream().mapToInt(ActivityMonth::commits).average().orElse(0);
        if (avgCommits >= 20) {
            score += 30;
        } else if (avgCommits >= 10) {
            score += 22;
        } else if (avgCommits >= 4) {
            score += 12;
        } else if (avgCommits >= 1) {
            score += 5;
        }

        ActivityMonth lastMonth = activity.get(activity.size() - 1);
        if (lastMonth.commits() > 0) {
            score += 20;
        } else if (activity.size() >= 2 && activity.get(activity.size() - 2).commits() > 0) {
            score += 10;
        }

        return Math.min(100, score);
    }

    private double calculateImpactScore(List<GitHubRepoData> repos) {
        if (repos.isEmpty()) return 0;

        int totalStars = repos.stream().mapToInt(GitHubRepoData::stargazersCount).sum();
        int totalForks = repos.stream().mapToInt(GitHubRepoData::forksCount).sum();

        double starPoints = totalStars >= 200 ? 40
                : totalStars >= 50 ? 32
                : totalStars >= 10 ? 22
                : totalStars > 0 ? 12 : 0;

        double forkPoints = totalForks >= 50 ? 30
                : totalForks >= 15 ? 22
                : totalForks >= 3 ? 14
                : totalForks > 0 ? 8 : 0;

        long realWorldCount = repos.stream().filter(repo -> {
            String name = repo.name().toLowerCase(Locale.ROOT);
            String desc = repo.description() != null ? repo.description().toLowerCase(Locale.ROOT) : "";
            boolean isPractice = name.contains("tutorial") || name.contains("practice")
                    || name.contains("learning") || name.contains("hello-world");
            boolean hasLiveOrRealSignal = (repo.homepage() != null && !repo.homepage().isBlank())
                    || desc.contains("app") || desc.contains("api") || desc.contains("platform")
                    || desc.contains("system") || desc.contains("service") || desc.contains("tool")
                    || repo.stargazersCount() >= 3;
            return !isPractice && hasLiveOrRealSignal;
        }).count();

        double realWorldRatio = realWorldCount / (double) Math.max(1, repos.size());
        return Math.min(100, starPoints + forkPoints + realWorldRatio * 30.0);
    }

    private double calculateTechnicalDepthScore(List<GitHubRepoData> repos) {
        if (repos.isEmpty()) return 0;

        Set<String> uniqueLanguages = repos.stream()
                .map(GitHubRepoData::language)
                .filter(lang -> lang != null && !lang.isBlank())
                .collect(Collectors.toSet());

        double diversityPoints = uniqueLanguages.size() >= 5 ? 35
                : uniqueLanguages.size() >= 3 ? 25
                : uniqueLanguages.size() >= 1 ? 15 : 0;

        long advancedCount = repos.stream().filter(repo -> {
            String desc = repo.description() != null ? repo.description().toLowerCase(Locale.ROOT) : "";
            String topics = String.join(" ", repo.topics() != null ? repo.topics() : List.of())
                    .toLowerCase(Locale.ROOT);
            String combined = desc + " " + topics;

            return repo.hasDocker()
                    || repo.hasCi()
                    || combined.contains("api")
                    || combined.contains("spring")
                    || combined.contains("react")
                    || combined.contains("microservice")
                    || combined.contains("database")
                    || combined.contains("ai")
                    || combined.contains("machine learning")
                    || combined.contains("docker")
                    || combined.contains("kubernetes")
                    || combined.contains("graphql")
                    || repo.stargazersCount() > 15;
        }).count();

        double advancedRatio = advancedCount / (double) Math.max(1, repos.size());
        return Math.min(100, diversityPoints + advancedRatio * 65.0);
    }

    private double calculateOrganizationScore(List<GitHubRepoData> repos, List<GitHubRepoData> pinnedRepos) {
        if (repos.isEmpty()) return 0;

        double pinnedPoints = pinnedRepos.size() >= 4 ? 40
                : pinnedRepos.size() >= 2 ? 25
                : !pinnedRepos.isEmpty() ? 15 : 0;

        long wellNamed = repos.stream().filter(repo -> {
            String name = repo.name().toLowerCase(Locale.ROOT);
            return name.length() >= 3 && name.length() <= 35 && !name.contains(" ")
                    && !Character.isDigit(name.charAt(0));
        }).count();
        double namingPoints = (wellNamed / (double) repos.size()) * 30.0;

        long completed = repos.stream()
                .filter(repo -> !repo.archived()
                        && repo.sizeKb() > 50
                        && ((repo.description() != null && !repo.description().isBlank())
                        || (repo.readmeContent() != null && !repo.readmeContent().isBlank())))
                .count();
        double completionPoints = (completed / (double) repos.size()) * 30.0;

        return Math.min(100, pinnedPoints + namingPoints + completionPoints);
    }

    private List<RepoAuditItem> buildRepoAudits(List<GitHubRepoData> repos) {
        return repos.stream().limit(10).map(repo -> {
            boolean hasReadme = repo.readmeContent() != null && !repo.readmeContent().isBlank();
            int readmeLen = hasReadme ? repo.readmeContent().length() : 0;
            boolean hasDescription = repo.description() != null && !repo.description().isBlank();
            boolean hasHomepage = repo.homepage() != null && !repo.homepage().isBlank();

            int health = 0;
            List<String> missing = new ArrayList<>();

            if (hasReadme && readmeLen >= 300) {
                health += 30;
            } else if (hasReadme) {
                health += 15;
                missing.add("Expand short README");
            } else {
                missing.add("Missing README.md");
            }

            if (hasDescription) {
                health += 15;
            } else {
                missing.add("Missing description");
            }

            if (repo.hasTests()) {
                health += 20;
            } else {
                missing.add("No automated tests detected");
            }

            if (repo.hasCi()) {
                health += 15;
            } else {
                missing.add("No CI/CD workflow");
            }

            if (repo.hasLicense()) {
                health += 10;
            } else {
                missing.add("Missing LICENSE");
            }

            if (hasHomepage || repo.hasDocker()) {
                health += 10;
            } else {
                missing.add("No live demo or Dockerfile");
            }

            return new RepoAuditItem(
                    repo.name(),
                    repo.htmlUrl(),
                    repo.description(),
                    repo.language(),
                    repo.stargazersCount(),
                    repo.forksCount(),
                    repo.sizeKb(),
                    repo.updatedAt(),
                    repo.homepage(),
                    repo.topics(),
                    repo.pinned(),
                    repo.archived(),
                    hasReadme,
                    readmeLen,
                    repo.hasTests(),
                    repo.hasCi(),
                    repo.hasDocker(),
                    repo.hasLicense(),
                    Math.min(100, health),
                    missing
            );
        }).toList();
    }

    public record ScoringResult(
            int score,
            ScoreBreakdown breakdown,
            VerdictDto verdict,
            List<RepoAuditItem> repoAudits
    ) {}
}
