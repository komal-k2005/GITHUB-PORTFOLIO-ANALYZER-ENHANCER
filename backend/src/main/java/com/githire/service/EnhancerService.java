package com.githire.service;

import com.githire.dto.ProfileReadmeRequest;
import com.githire.dto.ProfileReadmeResponse;
import com.githire.dto.ReadmeGenerateResponse;
import com.githire.dto.RepoReadmeRequest;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class EnhancerService {

    private final OpenAiClientService openAiClient;

    public EnhancerService(OpenAiClientService openAiClient) {
        this.openAiClient = openAiClient;
    }

    public ReadmeGenerateResponse generateRepoReadme(RepoReadmeRequest req) {
        if (openAiClient.isConfigured()) {
            String prompt = """
                    Write a clean, recruiter-ready GitHub README.md for repository "%s/%s".
                    Description: %s
                    Primary Language: %s
                    Topics: %s
                    Live Demo: %s
                    Has Tests: %s | Has CI: %s | Has Docker: %s | Has License: %s

                    Include: Title + badges, Overview, Key Features, Tech Stack, Architecture/Project Structure,
                    Getting Started (Prerequisites, Installation, Run), Testing, and License.
                    Return ONLY raw Markdown.
                    """.formatted(
                    req.username(),
                    req.repoName(),
                    safe(req.description(), "A software engineering project"),
                    safe(req.language(), "Multi-language"),
                    req.topics() != null && !req.topics().isEmpty() ? String.join(", ", req.topics()) : "software-engineering",
                    safe(req.homepage(), "Not deployed yet"),
                    req.hasTests(),
                    req.hasCi(),
                    req.hasDocker(),
                    req.hasLicense()
            );

            Optional<String> aiMd = openAiClient.complete(
                    "You write crisp, accurate, production-quality GitHub README.md documentation.",
                    prompt,
                    false,
                    1100
            );
            if (aiMd.isPresent()) {
                return new ReadmeGenerateResponse(aiMd.get(), true);
            }
        }

        return new ReadmeGenerateResponse(buildRepoReadmeTemplate(req), false);
    }

    public ProfileReadmeResponse generateProfileReadme(ProfileReadmeRequest req) {
        String name = safe(req.displayName(), req.username());
        String role = safe(req.targetRole(), "Full-Stack Software Engineer");
        List<String> langs = req.topLanguages() != null && !req.topLanguages().isEmpty()
                ? req.topLanguages()
                : List.of("Java", "JavaScript", "React", "Spring Boot");
        List<String> repos = req.topRepoNames() != null ? req.topRepoNames() : List.of();

        String suggestedBio = "%s · Building scalable apps with %s".formatted(
                role,
                String.join(", ", langs.stream().limit(3).toList())
        );

        if (openAiClient.isConfigured()) {
            String prompt = """
                    Generate a clean, concise GitHub Profile README.md (for repo %s/%s).
                    Developer Name: %s
                    Target Role: %s
                    Top Languages: %s
                    Featured Repos: %s

                    Keep it professional (no clutter), with: Intro, Tech Stack badges, Featured Projects, and Connect section.
                    Return ONLY raw Markdown.
                    """.formatted(
                    req.username(),
                    req.username(),
                    name,
                    role,
                    String.join(", ", langs),
                    repos.isEmpty() ? "none" : String.join(", ", repos)
            );

            Optional<String> aiMd = openAiClient.complete(
                    "You create clean, modern GitHub profile READMEs tailored to tech recruiters.",
                    prompt,
                    false,
                    900
            );
            if (aiMd.isPresent()) {
                return new ProfileReadmeResponse(aiMd.get(), suggestedBio, repos.stream().limit(6).toList(), true);
            }
        }

        StringBuilder featured = new StringBuilder();
        if (repos.isEmpty()) {
            featured.append("- Add your top 4-6 original projects here with 1-line impact summaries & live demo links.\n");
        } else {
            for (String repo : repos.stream().limit(6).toList()) {
                featured.append("- **[%s](https://github.com/%s/%s)** — Production-focused project demonstrating clean architecture & real-world problem solving.\n"
                        .formatted(repo, req.username(), repo));
            }
        }

        String markdown = """
                # Hi, I'm %s 👋

                **%s** passionate about building reliable, well-tested, and user-focused software.

                ## 🛠 Tech Stack
                %s

                ## 🚀 Featured Projects
                %s
                ## 📊 GitHub Stats
                ![GitHub Stats](https://github-readme-stats.vercel.app/api?username=%s&show_icons=true&theme=tokyonight)

                ## 📫 Connect
                - GitHub: [@%s](https://github.com/%s)
                """.formatted(
                name,
                role,
                langs.stream().map(l -> "`" + l + "`").reduce((a, b) -> a + " · " + b).orElse("`Java` · `React`"),
                featured.toString().trim(),
                req.username(),
                req.username(),
                req.username()
        );

        return new ProfileReadmeResponse(markdown, suggestedBio, repos.stream().limit(6).toList(), false);
    }

    private String buildRepoReadmeTemplate(RepoReadmeRequest req) {
        String lang = safe(req.language(), "Software");
        String desc = safe(req.description(), "A clean, modular application built with " + lang + ".");
        String demoSection = (req.homepage() != null && !req.homepage().isBlank())
                ? "## 🔗 Live Demo\n\n[View Live Application](" + req.homepage() + ")\n"
                : "## 🔗 Live Demo\n\n_Add your deployed demo link or screenshots here._\n";

        String testCmd = switch (lang.toLowerCase()) {
            case "java" -> "./mvnw test";
            case "python" -> "pytest";
            default -> "npm test";
        };

        String runCmd = switch (lang.toLowerCase()) {
            case "java" -> "./mvnw spring-boot:run";
            case "python" -> "python main.py";
            default -> "npm install && npm run dev";
        };

        return """
                # %s

                ![Language](https://img.shields.io/badge/Language-%s-06b6d4?style=flat-square)
                ![License](https://img.shields.io/badge/License-%s-10b981?style=flat-square)

                > %s

                ## ✨ Key Features
                - Clean, modular architecture focused on maintainability and performance
                - %s
                - %s

                ## 🛠 Tech Stack
                - **Primary Language:** %s
                - **Topics:** %s

                %s
                ## 🚀 Getting Started

                ```bash
                git clone https://github.com/%s/%s.git
                cd %s
                %s
                ```

                ## 🧪 Running Tests

                ```bash
                %s
                ```

                ## 📄 License
                %s
                """.formatted(
                req.repoName(),
                lang.replace(" ", "%20"),
                req.hasLicense() ? "Licensed" : "MIT",
                desc,
                req.hasTests() ? "Automated test suite included" : "TODO: Add unit & integration test coverage",
                req.hasCi() ? "CI/CD workflow configured" : "TODO: Add GitHub Actions CI workflow",
                lang,
                req.topics() != null && !req.topics().isEmpty() ? String.join(", ", req.topics()) : lang,
                demoSection,
                req.username(),
                req.repoName(),
                req.repoName(),
                runCmd,
                testCmd,
                req.hasLicense() ? "See `LICENSE` in this repository." : "Recommended: Add an `MIT` `LICENSE` file."
        );
    }

    private String safe(String value, String fallback) {
        return value != null && !value.isBlank() ? value.trim() : fallback;
    }
}
