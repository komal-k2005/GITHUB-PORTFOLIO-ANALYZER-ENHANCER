package com.githire.service;

import com.githire.dto.ActivityMonth;
import com.githire.dto.AnalysisHistoryItem;
import com.githire.dto.AnalysisResponse;
import com.githire.dto.AnalyzeRequest;
import com.githire.dto.ComparisonResult;
import com.githire.dto.FeedbackResult;
import com.githire.dto.ProfileSummary;
import com.githire.dto.RoleMatchResult;
import com.githire.entity.AnalysisSnapshot;
import com.githire.model.GitHubProfileData;
import com.githire.model.GitHubRepoData;
import com.githire.repository.AnalysisSnapshotRepository;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AnalysisService {

    private final GitHubClientService gitHubClient;
    private final PortfolioScoringService scoringService;
    private final FeedbackService feedbackService;
    private final RoleMatchService roleMatchService;
    private final ComparisonService comparisonService;
    private final AnalysisSnapshotRepository snapshotRepository;

    public AnalysisService(
            GitHubClientService gitHubClient,
            PortfolioScoringService scoringService,
            FeedbackService feedbackService,
            RoleMatchService roleMatchService,
            ComparisonService comparisonService,
            AnalysisSnapshotRepository snapshotRepository
    ) {
        this.gitHubClient = gitHubClient;
        this.scoringService = scoringService;
        this.feedbackService = feedbackService;
        this.roleMatchService = roleMatchService;
        this.comparisonService = comparisonService;
        this.snapshotRepository = snapshotRepository;
    }

    public AnalysisResponse analyze(AnalyzeRequest request) {
        String username = gitHubClient.normalizeUsername(request.username());
        GitHubProfileData profile = gitHubClient.fetchProfile(username);
        PortfolioScoringService.ScoringResult scoring = scoringService.score(profile);

        ProfileSummary summary = buildSummary(profile);
        FeedbackResult feedback = feedbackService.generateFeedback(
                username,
                scoring.score(),
                scoring.breakdown(),
                summary,
                profile,
                scoring.repoAudits()
        );

        RoleMatchResult roleMatch = roleMatchService.evaluate(
                profile,
                request.targetRole(),
                request.customKeywords()
        );

        ComparisonResult comparison = null;
        if (request.compareUsername() != null && !request.compareUsername().isBlank()) {
            String compareUser = gitHubClient.normalizeUsername(request.compareUsername());
            if (!compareUser.isBlank() && !compareUser.equalsIgnoreCase(username)) {
                try {
                    GitHubProfileData compareProfile = gitHubClient.fetchProfile(compareUser);
                    PortfolioScoringService.ScoringResult compareScoring = scoringService.score(compareProfile);
                    comparison = comparisonService.compare(
                            username,
                            scoring.score(),
                            scoring.breakdown(),
                            profile,
                            compareUser,
                            compareScoring.score(),
                            compareScoring.breakdown(),
                            compareProfile
                    );
                } catch (Exception ignored) {
                    // Continue primary analysis even if comparison profile fails
                }
            }
        }

        snapshotRepository.save(new AnalysisSnapshot(
                username,
                scoring.score(),
                request.targetRole(),
                Instant.now()
        ));

        List<AnalysisHistoryItem> history = getHistory(username);

        return new AnalysisResponse(
                username,
                scoring.score(),
                scoring.verdict(),
                scoring.breakdown(),
                summary,
                scoring.repoAudits(),
                feedback,
                roleMatch,
                comparison,
                history
        );
    }

    public List<AnalysisHistoryItem> getHistory(String rawUsername) {
        String username = gitHubClient.normalizeUsername(rawUsername);
        List<AnalysisSnapshot> snapshots = new java.util.ArrayList<>(
                snapshotRepository.findTop20ByUsernameIgnoreCaseOrderByAnalyzedAtDesc(username)
        );
        Collections.reverse(snapshots);
        return snapshots.stream()
                .map(s -> new AnalysisHistoryItem(
                        s.getId(),
                        s.getUsername(),
                        s.getScore(),
                        s.getTargetRole(),
                        s.getAnalyzedAt().toString()
                ))
                .toList();
    }

    private ProfileSummary buildSummary(GitHubProfileData profile) {
        List<GitHubRepoData> repos = profile.repos();
        int totalStars = repos.stream().mapToInt(GitHubRepoData::stargazersCount).sum();
        int totalForks = repos.stream().mapToInt(GitHubRepoData::forksCount).sum();
        String lastActive = repos.isEmpty() ? null : repos.get(0).updatedAt();

        int activityMonths = Math.max(1, profile.activity().size());
        double avgCommits = profile.activity().stream().mapToInt(ActivityMonth::commits).sum()
                / (double) activityMonths;

        return new ProfileSummary(
                profile.user(),
                repos.size(),
                profile.pinnedRepos().size(),
                totalStars,
                totalForks,
                profile.languages().stream().limit(5).toList(),
                profile.languages(),
                profile.activity(),
                lastActive,
                avgCommits,
                profile.totalCommitsLastYear(),
                profile.exactDataFromGraphQl()
        );
    }
}
