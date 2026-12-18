package com.githire.service;

import com.githire.dto.LanguageStat;
import com.githire.dto.RoleDefinitionDto;
import com.githire.dto.RoleMatchResult;
import com.githire.model.GitHubProfileData;
import com.githire.model.GitHubRepoData;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class RoleMatchService {

    private static final Map<String, RoleDefinitionDto> ROLES = new LinkedHashMap<>();

    static {
        ROLES.put("backend-java", new RoleDefinitionDto(
                "backend-java",
                "Java / Spring Boot Backend Engineer",
                "REST APIs, microservices, databases, automated tests, Docker, and CI/CD.",
                List.of("java", "spring", "sql", "docker", "rest", "testing", "ci/cd")
        ));
        ROLES.put("frontend-react", new RoleDefinitionDto(
                "frontend-react",
                "Frontend React / TypeScript Engineer",
                "Modern React UI, TypeScript/JavaScript, CSS/Tailwind, testing, and deployed demos.",
                List.of("javascript", "typescript", "react", "css", "tailwind", "testing", "live-demo")
        ));
        ROLES.put("fullstack", new RoleDefinitionDto(
                "fullstack",
                "Full-Stack Software Engineer",
                "End-to-end web apps combining frontend UI, backend APIs, databases, and deployment.",
                List.of("javascript", "typescript", "java", "python", "react", "api", "sql", "docker")
        ));
        ROLES.put("ai-ml", new RoleDefinitionDto(
                "ai-ml",
                "AI / Machine Learning Engineer",
                "Python data/ML pipelines, LLM integrations, notebooks, APIs, and reproducible docs.",
                List.of("python", "jupyter", "machine-learning", "llm", "api", "docker", "testing")
        ));
        ROLES.put("devops-cloud", new RoleDefinitionDto(
                "devops-cloud",
                "DevOps / Cloud Engineer",
                "Containers, CI/CD automation, infrastructure-as-code, Linux scripting, and monitoring.",
                List.of("docker", "kubernetes", "ci/cd", "shell", "terraform", "go", "python")
        ));
    }

    public List<RoleDefinitionDto> listRoles() {
        return new ArrayList<>(ROLES.values());
    }

    public RoleMatchResult evaluate(GitHubProfileData profile, String roleId, String customKeywords) {
        if ((roleId == null || roleId.isBlank()) && (customKeywords == null || customKeywords.isBlank())) {
            return null;
        }

        RoleDefinitionDto role = (roleId != null && ROLES.containsKey(roleId))
                ? ROLES.get(roleId)
                : new RoleDefinitionDto(
                        "custom",
                        "Custom Role / Job Description Match",
                        "Matched against your custom target skills.",
                        List.of()
                );

        List<String> targetSkills = new ArrayList<>(role.requiredSkills());
        if (customKeywords != null && !customKeywords.isBlank()) {
            for (String token : customKeywords.split("[,\\s;/]+")) {
                String clean = token.trim().toLowerCase(Locale.ROOT);
                if (clean.length() >= 2 && !targetSkills.contains(clean)) {
                    targetSkills.add(clean);
                }
            }
        }

        if (targetSkills.isEmpty()) {
            return null;
        }

        String corpus = buildProfileCorpus(profile);
        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        for (String skill : targetSkills) {
            if (matchesSkill(skill, corpus, profile)) {
                matched.add(skill);
            } else {
                missing.add(skill);
            }
        }

        int matchScore = (int) Math.round((matched.size() * 100.0) / targetSkills.size());
        List<String> recommendations = buildRecommendations(role.name(), matched, missing);

        return new RoleMatchResult(
                role.id(),
                role.name(),
                matchScore,
                matched,
                missing,
                recommendations
        );
    }

    private String buildProfileCorpus(GitHubProfileData profile) {
        StringBuilder sb = new StringBuilder();
        if (profile.user() != null && profile.user().bio() != null) {
            sb.append(profile.user().bio()).append(' ');
        }
        if (profile.languages() != null) {
            for (LanguageStat lang : profile.languages()) {
                sb.append(lang.name()).append(' ');
            }
        }
        if (profile.repos() != null) {
            for (GitHubRepoData repo : profile.repos()) {
                sb.append(repo.name()).append(' ');
                if (repo.language() != null) sb.append(repo.language()).append(' ');
                if (repo.description() != null) sb.append(repo.description()).append(' ');
                if (repo.topics() != null) sb.append(String.join(" ", repo.topics())).append(' ');
                if (repo.readmeContent() != null) sb.append(repo.readmeContent()).append(' ');
            }
        }
        return sb.toString().toLowerCase(Locale.ROOT);
    }

    private boolean matchesSkill(String skill, String corpus, GitHubProfileData profile) {
        List<GitHubRepoData> repos = profile.repos() != null ? profile.repos() : List.of();
        return switch (skill) {
            case "testing" -> repos.stream().anyMatch(GitHubRepoData::hasTests)
                    || corpus.contains("junit") || corpus.contains("jest") || corpus.contains("pytest");
            case "ci/cd" -> repos.stream().anyMatch(GitHubRepoData::hasCi)
                    || corpus.contains("github actions") || corpus.contains("ci/cd");
            case "docker" -> repos.stream().anyMatch(GitHubRepoData::hasDocker)
                    || corpus.contains("docker");
            case "live-demo" -> repos.stream().anyMatch(r -> r.homepage() != null && !r.homepage().isBlank())
                    || corpus.contains("vercel") || corpus.contains("netlify");
            case "spring" -> corpus.contains("spring") || corpus.contains("spring-boot");
            case "sql" -> corpus.contains("sql") || corpus.contains("postgres")
                    || corpus.contains("mysql") || corpus.contains("jpa");
            case "machine-learning" -> corpus.contains("machine learning") || corpus.contains("pytorch")
                    || corpus.contains("tensorflow") || corpus.contains("scikit");
            case "llm" -> corpus.contains("llm") || corpus.contains("openai")
                    || corpus.contains("langchain") || corpus.contains("rag");
            case "jupyter" -> corpus.contains("jupyter");
            case "rest", "api" -> corpus.contains("api") || corpus.contains("rest");
            default -> corpus.contains(skill);
        };
    }

    private List<String> buildRecommendations(String roleName, List<String> matched, List<String> missing) {
        List<String> recs = new ArrayList<>();
        if (missing.isEmpty()) {
            recs.add("Strong alignment with " + roleName + ". Pin your top 4-6 relevant repos and keep READMEs detailed.");
            return recs;
        }
        recs.add("Add 1-2 showcase repositories highlighting: " + String.join(", ", missing.stream().limit(3).toList()) + ".");
        if (missing.contains("testing")) {
            recs.add("Add unit/integration tests (JUnit, Jest, or Pytest) to your top pinned repositories.");
        }
        if (missing.contains("ci/cd")) {
            recs.add("Add a .github/workflows/ci.yml pipeline so recruiters see automated build & test checks.");
        }
        if (missing.contains("docker")) {
            recs.add("Containerize your main full-stack/backend project with a Dockerfile and docker-compose.yml.");
        }
        if (missing.contains("live-demo")) {
            recs.add("Deploy at least 2 projects and set the GitHub repository Homepage URL.");
        }
        if (!matched.isEmpty()) {
            recs.add("Make sure your matched skills (" + String.join(", ", matched) + ") appear clearly in your pinned repo descriptions and topics.");
        }
        return recs;
    }
}
