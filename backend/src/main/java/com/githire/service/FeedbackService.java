package com.githire.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.githire.dto.FeedbackResult;
import com.githire.dto.ProfileSummary;
import com.githire.dto.RepoAuditItem;
import com.githire.dto.ScoreBreakdown;
import com.githire.model.GitHubProfileData;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class FeedbackService {

    private final OpenAiClientService openAiClient;

    public FeedbackService(OpenAiClientService openAiClient) {
        this.openAiClient = openAiClient;
    }

    public FeedbackResult generateFeedback(
            String username,
            int score,
            ScoreBreakdown breakdown,
            ProfileSummary summary,
            GitHubProfileData profile,
            List<RepoAuditItem> repoAudits
    ) {
        if (openAiClient.isConfigured()) {
            Optional<FeedbackResult> aiResult = tryOpenAiFeedback(username, score, breakdown, summary, repoAudits);
            if (aiResult.isPresent()) {
                return aiResult.get();
            }
        }
        return generateRuleBasedFeedback(score, breakdown, summary, profile, repoAudits);
    }

    private Optional<FeedbackResult> tryOpenAiFeedback(
            String username,
            int score,
            ScoreBreakdown breakdown,
            ProfileSummary summary,
            List<RepoAuditItem> repoAudits
    ) {
        String topReposText = repoAudits.stream()
                .limit(5)
                .map(r -> "- %s (%s): %s | %d stars, health %d/100, missing: %s".formatted(
                        r.name(),
                        r.language() != null && !r.language().isBlank() ? r.language() : "n/a",
                        r.description() != null && !r.description().isBlank() ? r.description() : "No description",
                        r.stars(),
                        r.healthScore(),
                        r.missingSignals().isEmpty() ? "none" : String.join(", ", r.missingSignals())
                ))
                .collect(Collectors.joining("\n"));

        String prompt = """
                You are a senior FAANG tech recruiter reviewing the GitHub profile of "%s".
                Portfolio Score: %d/100
                Breakdown: Documentation %d, Code Quality %d, Activity %d, Impact %d, Technical Depth %d, Organization %d
                Repos: %d | Stars: %d | Forks: %d | Avg commits/month: %.1f
                Primary Languages: %s
                Top Repositories:
                %s

                Return ONLY valid JSON with keys:
                {
                  "strengths": ["..."],
                  "weaknesses": ["..."],
                  "redFlags": ["..."],
                  "improvements": ["...", "...", "...", "...", "..."],
                  "roadmap": "Week 1: ...\\nWeek 2: ...\\nWeek 3: ...\\nWeek 4: ..."
                }
                """.formatted(
                username,
                score,
                breakdown.documentation(),
                breakdown.codeQuality(),
                breakdown.activity(),
                breakdown.impact(),
                breakdown.technicalDepth(),
                breakdown.organization(),
                summary.repoCount(),
                summary.totalStars(),
                summary.totalForks(),
                summary.avgCommitsPerMonth(),
                summary.primaryLanguages().stream().map(l -> l.name()).collect(Collectors.joining(", ")),
                topReposText
        );

        Optional<JsonNode> jsonOpt = openAiClient.completeJson(
                "You are a senior technical recruiter evaluating developer GitHub portfolios. Respond with concise, honest, actionable JSON.",
                prompt,
                1200
        );

        return jsonOpt.map(json -> new FeedbackResult(
                true,
                readStringList(json.path("strengths")),
                readStringList(json.path("weaknesses")),
                readStringList(json.path("redFlags")),
                readStringList(json.path("improvements")),
                json.path("roadmap").asText("")
        ));
    }

    public FeedbackResult generateRuleBasedFeedback(
            int score,
            ScoreBreakdown breakdown,
            ProfileSummary summary,
            GitHubProfileData profile,
            List<RepoAuditItem> repoAudits
    ) {
        List<String> strengths = new ArrayList<>();
        List<String> weaknesses = new ArrayList<>();
        List<String> redFlags = new ArrayList<>();
        List<String> improvements = new ArrayList<>();

        if (breakdown.documentation() >= 70) {
            strengths.add("Strong documentation quality with clear READMEs and project descriptions.");
        }
        if (summary.totalStars() >= 25) {
            strengths.add("Notable community traction with " + summary.totalStars() + " total stars.");
        }
        if (summary.primaryLanguages().size() >= 3) {
            strengths.add("Versatile stack across " + summary.primaryLanguages().size() + " primary languages.");
        }
        if (breakdown.activity() >= 70) {
            strengths.add("Consistent development activity across recent months.");
        }
        if (repoAudits.stream().anyMatch(RepoAuditItem::hasCi)) {
            strengths.add("Automated CI/CD workflows detected — strong engineering maturity signal.");
        }
        if (repoAudits.stream().anyMatch(RepoAuditItem::hasTests)) {
            strengths.add("Automated test suites present in top repositories.");
        }
        if (summary.pinnedCount() >= 4) {
            strengths.add("Well-curated profile with " + summary.pinnedCount() + " highlighted repositories.");
        }

        if (breakdown.documentation() < 60) {
            weaknesses.add("Documentation needs improvement — several top repos lack detailed READMEs or setup guides.");
        }
        if (summary.repoCount() < 5) {
            weaknesses.add("Small public portfolio (" + summary.repoCount() + " original repos) — add more complete real-world projects.");
        }
        if (breakdown.codeQuality() < 60) {
            weaknesses.add("Missing engineering quality signals (automated tests, CI/CD pipelines, Docker, or LICENSE).");
        }
        if (breakdown.activity() < 55) {
            weaknesses.add("Inconsistent commit cadence — maintain steady weekly contributions.");
        }
        if (breakdown.impact() < 50) {
            weaknesses.add("Limited project impact — focus on deployed demos and solving real user problems.");
        }

        if (summary.repoCount() == 0) {
            redFlags.add("No original public repositories found — recruiters cannot evaluate your code.");
        }
        if (summary.repoCount() > 0 && breakdown.documentation() < 35) {
            redFlags.add("Most repositories are missing READMEs — a top recruiter red flag.");
        }
        if (breakdown.activity() < 30 && summary.repoCount() > 0) {
            redFlags.add("Low recent activity — profile appears inactive to hiring managers.");
        }
        if (repoAudits.stream().noneMatch(RepoAuditItem::hasTests) && summary.repoCount() >= 3) {
            redFlags.add("No test suites detected across top repositories.");
        }

        improvements.add("Use the 1-Click README Enhancer below to add architecture, setup steps, and badges to your weakest repos.");
        improvements.add("Add automated tests and a .github/workflows/ci.yml pipeline to your top 2 pinned projects.");
        improvements.add("Deploy live demos (Vercel, Render, Railway, or Docker) and add the URL to each repo's Homepage field.");
        improvements.add("Pin 4-6 diverse, production-style repositories and create a custom username/username profile README.");
        improvements.add("Keep steady commit momentum (aim for 10+ meaningful commits per month with descriptive messages).");

        List<String> focusAreas = new ArrayList<>();
        if (breakdown.documentation() < 65) focusAreas.add("Documentation");
        if (breakdown.codeQuality() < 65) focusAreas.add("Tests & CI/CD");
        if (breakdown.impact() < 65) focusAreas.add("Live Demos & Impact");
        if (breakdown.activity() < 65) focusAreas.add("Commit Consistency");
        if (focusAreas.isEmpty()) focusAreas.add("Open-source visibility & system design depth");

        String roadmap = """
                30-Day Recruiter-Ready Plan (Current Score: %d/100):
                Week 1: Upgrade READMEs, descriptions, and LICENSE files on your top 4 repositories.
                Week 2: Add unit/integration tests and GitHub Actions CI to your #1 showcase project.
                Week 3: Deploy live demos, add Docker support, and update repository Homepage links & topics.
                Week 4: Create a standout profile README, pin your best 6 projects, and maintain weekly commits.

                Priority Focus Areas: %s""".formatted(score, String.join(", ", focusAreas));

        return new FeedbackResult(
                false,
                strengths.isEmpty() ? List.of("Solid starting foundation — ready to level up with targeted polish.") : strengths,
                weaknesses.isEmpty() ? List.of("Continue polishing documentation and test coverage across new projects.") : weaknesses,
                redFlags,
                improvements,
                roadmap
        );
    }

    private List<String> readStringList(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node != null && node.isArray()) {
            node.forEach(item -> {
                String text = item.asText("");
                if (!text.isBlank()) list.add(text);
            });
        }
        return list;
    }
}
