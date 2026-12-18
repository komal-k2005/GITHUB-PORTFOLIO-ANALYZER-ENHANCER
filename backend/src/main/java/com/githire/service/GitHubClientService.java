package com.githire.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.githire.dto.ActivityMonth;
import com.githire.dto.LanguageStat;
import com.githire.dto.ProfileUserDto;
import com.githire.exception.GitHubApiException;
import com.githire.model.GitHubProfileData;
import com.githire.model.GitHubRepoData;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

@Service
public class GitHubClientService {

    private static final DateTimeFormatter MONTH_LABEL_FORMATTER =
            DateTimeFormatter.ofPattern("MMM yyyy", Locale.US);

    private final RestClient restClient;
    private final RestClient plainRestClient;
    private final ExecutorService executor;
    private final String githubToken;
    private final String graphqlUrl;

    public GitHubClientService(
            RestClient.Builder restClientBuilder,
            ExecutorService githubExecutor,
            @Value("${githire.github.api-base:https://api.github.com}") String apiBase,
            @Value("${githire.github.graphql-url:https://api.github.com/graphql}") String graphqlUrl,
            @Value("${githire.github.token:}") String githubToken
    ) {
        this.plainRestClient = restClientBuilder.build();
        this.restClient = restClientBuilder.baseUrl(apiBase).build();
        this.executor = githubExecutor;
        this.graphqlUrl = graphqlUrl;
        this.githubToken = githubToken != null ? githubToken.trim() : "";
    }

    @Cacheable(value = "githubProfiles", key = "#rawUsername.trim().toLowerCase()")
    public GitHubProfileData fetchProfile(String rawUsername) {
        String username = normalizeUsername(rawUsername);
        JsonNode userJson = fetchJson("/users/" + username, true);
        ProfileUserDto userDto = mapUser(userJson, username);

        JsonNode reposArray = fetchJson("/users/" + username + "/repos?per_page=100&sort=updated", false);
        List<JsonNode> allRepoNodes = new ArrayList<>();
        if (reposArray != null && reposArray.isArray()) {
            reposArray.forEach(allRepoNodes::add);
        }

        // Filter out forks BEFORE sampling languages, READMEs, and repo contents
        List<JsonNode> originalRepoNodes = allRepoNodes.stream()
                .filter(node -> !node.path("fork").asBoolean(false))
                .toList();

        GraphQlSignals graphQlSignals = hasToken() ? fetchGraphQlSignals(username) : GraphQlSignals.empty();
        Set<String> pinnedNames = graphQlSignals.pinnedRepoNames();

        // Sample top repos in parallel (8 with token, 4 without token to conserve rate limit)
        int sampleLimit = hasToken() ? 8 : 4;
        List<JsonNode> sampleNodes = originalRepoNodes.stream().limit(sampleLimit).toList();
        Map<String, CompletableFuture<RepoExtras>> extrasFutures = new LinkedHashMap<>();
        for (JsonNode repoNode : sampleNodes) {
            String repoName = repoNode.path("name").asText("");
            if (!repoName.isBlank()) {
                extrasFutures.put(repoName, CompletableFuture.supplyAsync(
                        () -> fetchRepoExtras(username, repoName), executor
                ));
            }
        }

        Map<String, Long> totalLanguageBytes = new HashMap<>();
        Map<String, RepoExtras> resolvedExtras = new HashMap<>();
        for (Map.Entry<String, CompletableFuture<RepoExtras>> entry : extrasFutures.entrySet()) {
            RepoExtras extras = entry.getValue().join();
            resolvedExtras.put(entry.getKey(), extras);
            extras.languages().forEach((lang, bytes) -> totalLanguageBytes.merge(lang, bytes, Long::sum));
        }

        // Fallback language tally from primary repo language if language endpoint yielded nothing
        if (totalLanguageBytes.isEmpty()) {
            for (JsonNode repoNode : originalRepoNodes) {
                String lang = repoNode.path("language").asText("");
                if (!lang.isBlank()) {
                    totalLanguageBytes.merge(lang, Math.max(1L, repoNode.path("size").asLong(1L)), Long::sum);
                }
            }
        }

        List<LanguageStat> languages = computeLanguageStats(totalLanguageBytes);

        // Determine pinned repos (exact GraphQL pinned names if available, otherwise top starred)
        Set<String> effectivePinned = new HashSet<>(pinnedNames);
        if (effectivePinned.isEmpty()) {
            originalRepoNodes.stream()
                    .sorted(Comparator.comparingInt((JsonNode n) -> n.path("stargazers_count").asInt(0)).reversed())
                    .limit(6)
                    .map(n -> n.path("name").asText(""))
                    .filter(name -> !name.isBlank())
                    .forEach(effectivePinned::add);
        }

        List<GitHubRepoData> repos = originalRepoNodes.stream()
                .map(node -> mapRepo(node, resolvedExtras.get(node.path("name").asText("")), effectivePinned))
                .toList();

        List<GitHubRepoData> pinnedRepos = repos.stream()
                .filter(GitHubRepoData::pinned)
                .toList();

        List<ActivityMonth> activity;
        int totalCommitsLastYear;
        boolean exactGraphQl = graphQlSignals.exact();
        if (exactGraphQl && !graphQlSignals.monthlyCommits().isEmpty()) {
            activity = graphQlSignals.monthlyCommits();
            totalCommitsLastYear = graphQlSignals.totalCommits();
        } else {
            activity = estimateActivityFromEventsAndRepos(username, originalRepoNodes);
            totalCommitsLastYear = activity.stream().mapToInt(ActivityMonth::commits).sum();
        }

        return new GitHubProfileData(
                userDto,
                repos,
                pinnedRepos,
                languages,
                activity,
                totalCommitsLastYear,
                exactGraphQl
        );
    }

    public String normalizeUsername(String input) {
        if (input == null) return "";
        String cleaned = input.trim();
        if (cleaned.contains("github.com/")) {
            int idx = cleaned.indexOf("github.com/") + "github.com/".length();
            cleaned = cleaned.substring(idx);
        }
        int qIdx = cleaned.indexOf('?');
        if (qIdx >= 0) cleaned = cleaned.substring(0, qIdx);
        int hIdx = cleaned.indexOf('#');
        if (hIdx >= 0) cleaned = cleaned.substring(0, hIdx);
        String[] parts = cleaned.split("/");
        return parts.length > 0 ? parts[0].trim() : cleaned.trim();
    }

    private RepoExtras fetchRepoExtras(String username, String repoName) {
        Map<String, Long> langs = new HashMap<>();
        String readme = null;
        boolean hasTests = false;
        boolean hasCi = false;
        boolean hasDocker = false;
        boolean hasLicenseFile = false;
        boolean hasSrcDir = false;
        String readmeDownloadUrl = "";

        if (hasToken()) {
            try {
                JsonNode langNode = fetchJson("/repos/" + username + "/" + repoName + "/languages", false);
                if (langNode != null && langNode.isObject()) {
                    langNode.fields().forEachRemaining(e -> langs.put(e.getKey(), e.getValue().asLong(0)));
                }
            } catch (Exception ignored) {
            }
        }

        try {
            JsonNode contents = fetchJson("/repos/" + username + "/" + repoName + "/contents", false);
            if (contents != null && contents.isArray()) {
                for (JsonNode item : contents) {
                    String name = item.path("name").asText("").toLowerCase(Locale.ROOT);
                    if (name.equals(".github") || name.equals(".gitlab-ci.yml") || name.equals("jenkinsfile")
                            || name.equals(".circleci")) {
                        hasCi = true;
                    }
                    if (name.equals("dockerfile") || name.startsWith("docker-compose")) {
                        hasDocker = true;
                    }
                    if (name.equals("test") || name.equals("tests") || name.equals("__tests__")
                            || name.equals("spec") || name.contains("jest.config") || name.contains("pytest")) {
                        hasTests = true;
                    }
                    if (name.startsWith("license")) {
                        hasLicenseFile = true;
                    }
                    if (name.equals("src") && "dir".equals(item.path("type").asText(""))) {
                        hasSrcDir = true;
                    }
                    if (readmeDownloadUrl.isBlank() && name.startsWith("readme")) {
                        readmeDownloadUrl = item.path("download_url").asText("");
                    }
                }
            }
            // Check standard Java/Maven/Gradle test layout if src/ exists and token is available
            if (!hasTests && hasSrcDir && hasToken()) {
                JsonNode srcTest = fetchJson("/repos/" + username + "/" + repoName + "/contents/src/test", false);
                if (srcTest != null && srcTest.isArray() && !srcTest.isEmpty()) {
                    hasTests = true;
                }
            }
        } catch (Exception ignored) {
        }

        // Fetch raw README from download_url (does not consume api.github.com rate limit)
        if (!readmeDownloadUrl.isBlank()) {
            try {
                readme = plainRestClient.get().uri(readmeDownloadUrl).retrieve().body(String.class);
            } catch (Exception ignored) {
            }
        } else if (hasToken()) {
            try {
                JsonNode readmeNode = fetchJson("/repos/" + username + "/" + repoName + "/readme", false);
                if (readmeNode != null && readmeNode.hasNonNull("content")) {
                    String encoded = readmeNode.get("content").asText("").replaceAll("\\s+", "");
                    byte[] decoded = Base64.getDecoder().decode(encoded);
                    readme = new String(decoded, StandardCharsets.UTF_8);
                }
            } catch (Exception ignored) {
            }
        }

        return new RepoExtras(langs, readme, hasTests, hasCi, hasDocker, hasLicenseFile);
    }

    private GitHubRepoData mapRepo(JsonNode node, RepoExtras extras, Set<String> pinnedNames) {
        String name = node.path("name").asText("");
        List<String> topics = new ArrayList<>();
        JsonNode topicsNode = node.path("topics");
        if (topicsNode.isArray()) {
            topicsNode.forEach(t -> topics.add(t.asText("")));
        }

        boolean hasLicense = !node.path("license").isMissingNode() && !node.path("license").isNull();
        String readme = extras != null ? extras.readmeContent() : null;
        boolean hasTests = extras != null && extras.hasTests();
        boolean hasCi = extras != null && extras.hasCi();
        boolean hasDocker = extras != null && extras.hasDocker();
        if (extras != null && extras.hasLicenseFile()) {
            hasLicense = true;
        }

        // Supplement with topic signals for repos beyond the sampled top 8
        for (String topic : topics) {
            String lower = topic.toLowerCase(Locale.ROOT);
            if (lower.contains("test") || lower.contains("junit") || lower.contains("jest")) hasTests = true;
            if (lower.contains("ci") || lower.contains("github-actions")) hasCi = true;
            if (lower.contains("docker") || lower.contains("kubernetes")) hasDocker = true;
        }

        return new GitHubRepoData(
                name,
                node.path("html_url").asText(""),
                node.path("description").isNull() ? "" : node.path("description").asText(""),
                node.path("language").isNull() ? "" : node.path("language").asText(""),
                node.path("stargazers_count").asInt(0),
                node.path("forks_count").asInt(0),
                node.path("size").asInt(0),
                node.path("updated_at").asText(""),
                node.path("homepage").isNull() ? "" : node.path("homepage").asText(""),
                topics,
                node.path("fork").asBoolean(false),
                node.path("archived").asBoolean(false),
                hasLicense,
                pinnedNames.contains(name),
                readme,
                hasTests,
                hasCi,
                hasDocker
        );
    }

    private ProfileUserDto mapUser(JsonNode user, String fallbackLogin) {
        return new ProfileUserDto(
                user.path("login").asText(fallbackLogin),
                user.path("name").isNull() ? user.path("login").asText(fallbackLogin) : user.path("name").asText(""),
                user.path("avatar_url").asText(""),
                user.path("bio").isNull() ? "" : user.path("bio").asText(""),
                user.path("company").isNull() ? "" : user.path("company").asText(""),
                user.path("location").isNull() ? "" : user.path("location").asText(""),
                user.path("blog").isNull() ? "" : user.path("blog").asText(""),
                user.path("followers").asInt(0),
                user.path("following").asInt(0),
                user.path("public_repos").asInt(0),
                user.path("html_url").asText("https://github.com/" + fallbackLogin)
        );
    }

    private List<LanguageStat> computeLanguageStats(Map<String, Long> totalLanguageBytes) {
        long totalBytes = totalLanguageBytes.values().stream().mapToLong(Long::longValue).sum();
        return totalLanguageBytes.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .map(entry -> new LanguageStat(
                        entry.getKey(),
                        entry.getValue(),
                        totalBytes > 0 ? (int) Math.round((entry.getValue() * 100.0) / totalBytes) : 0
                ))
                .toList();
    }

    private List<ActivityMonth> estimateActivityFromEventsAndRepos(String username, List<JsonNode> repos) {
        Map<YearMonth, Integer> buckets = new LinkedHashMap<>();
        YearMonth current = YearMonth.now(ZoneOffset.UTC);
        for (int i = 11; i >= 0; i--) {
            buckets.put(current.minusMonths(i), 0);
        }

        // Real recent push events (last ~90 days public events)
        try {
            JsonNode events = fetchJson("/users/" + username + "/events/public?per_page=100", false);
            if (events != null && events.isArray()) {
                for (JsonNode event : events) {
                    String type = event.path("type").asText("");
                    String createdAt = event.path("created_at").asText("");
                    if (!createdAt.isBlank()) {
                        YearMonth ym = YearMonth.from(Instant.parse(createdAt).atZone(ZoneOffset.UTC));
                        if (buckets.containsKey(ym)) {
                            int count = "PushEvent".equals(type)
                                    ? Math.max(1, event.path("payload").path("size").asInt(1))
                                    : 1;
                            buckets.merge(ym, count, Integer::sum);
                        }
                    }
                }
            }
        } catch (Exception ignored) {
        }

        // Supplement older months with pushed_at / updated_at repo activity
        for (JsonNode repo : repos) {
            String pushedAt = repo.path("pushed_at").asText(repo.path("updated_at").asText(""));
            if (!pushedAt.isBlank()) {
                try {
                    YearMonth ym = YearMonth.from(Instant.parse(pushedAt).atZone(ZoneOffset.UTC));
                    if (buckets.containsKey(ym) && buckets.get(ym) == 0) {
                        buckets.merge(ym, Math.max(1, repo.path("stargazers_count").asInt(0) / 10 + 2), Integer::sum);
                    }
                } catch (Exception ignored) {
                }
            }
        }

        return buckets.entrySet().stream()
                .map(e -> new ActivityMonth(e.getKey().format(MONTH_LABEL_FORMATTER), e.getValue()))
                .toList();
    }

    private GraphQlSignals fetchGraphQlSignals(String username) {
        try {
            String query = """
                    query($login: String!) {
                      user(login: $login) {
                        pinnedItems(first: 6, types: REPOSITORY) {
                          nodes {
                            ... on Repository { name }
                          }
                        }
                        contributionsCollection {
                          contributionCalendar {
                            totalContributions
                            weeks {
                              contributionDays {
                                date
                                contributionCount
                              }
                            }
                          }
                        }
                      }
                    }
                    """;

            Map<String, Object> body = Map.of(
                    "query", query,
                    "variables", Map.of("login", username)
            );

            JsonNode res = plainRestClient
                    .post()
                    .uri(graphqlUrl)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + githubToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            if (res == null || res.has("errors") || res.path("data").path("user").isNull()) {
                return GraphQlSignals.empty();
            }

            JsonNode userNode = res.path("data").path("user");
            Set<String> pinned = new HashSet<>();
            for (JsonNode node : userNode.path("pinnedItems").path("nodes")) {
                String name = node.path("name").asText("");
                if (!name.isBlank()) pinned.add(name);
            }

            JsonNode calendar = userNode.path("contributionsCollection").path("contributionCalendar");
            int totalContributions = calendar.path("totalContributions").asInt(0);

            Map<YearMonth, Integer> monthly = new LinkedHashMap<>();
            YearMonth current = YearMonth.now(ZoneOffset.UTC);
            for (int i = 11; i >= 0; i--) {
                monthly.put(current.minusMonths(i), 0);
            }

            for (JsonNode week : calendar.path("weeks")) {
                for (JsonNode day : week.path("contributionDays")) {
                    String dateStr = day.path("date").asText("");
                    int count = day.path("contributionCount").asInt(0);
                    if (!dateStr.isBlank()) {
                        YearMonth ym = YearMonth.from(LocalDate.parse(dateStr));
                        if (monthly.containsKey(ym)) {
                            monthly.merge(ym, count, Integer::sum);
                        }
                    }
                }
            }

            List<ActivityMonth> activity = monthly.entrySet().stream()
                    .map(e -> new ActivityMonth(e.getKey().format(MONTH_LABEL_FORMATTER), e.getValue()))
                    .toList();

            return new GraphQlSignals(true, pinned, activity, totalContributions);
        } catch (Exception ignored) {
            return GraphQlSignals.empty();
        }
    }

    private JsonNode fetchJson(String path, boolean throwOnError) {
        try {
            RestClient.RequestHeadersSpec<?> req = restClient.get()
                    .uri(path)
                    .header(HttpHeaders.ACCEPT, "application/vnd.github.v3+json")
                    .header(HttpHeaders.USER_AGENT, "GitHire-Portfolio-Analyzer");

            if (hasToken()) {
                req = req.header(HttpHeaders.AUTHORIZATION, "Bearer " + githubToken);
            }

            return req.retrieve().body(JsonNode.class);
        } catch (HttpClientErrorException ex) {
            if (!throwOnError) {
                return null;
            }
            if (ex.getStatusCode() == HttpStatus.NOT_FOUND) {
                throw new GitHubApiException("GitHub user not found", HttpStatus.NOT_FOUND);
            }
            if (ex.getStatusCode() == HttpStatus.FORBIDDEN || ex.getStatusCode().value() == 429) {
                throw new GitHubApiException(
                        "GitHub API rate limit reached. Configure GITHUB_TOKEN for 5,000 requests/hour.",
                        HttpStatus.TOO_MANY_REQUESTS
                );
            }
            throw new GitHubApiException("GitHub API error: " + ex.getStatusText(), HttpStatus.BAD_GATEWAY);
        }
    }

    private boolean hasToken() {
        return !githubToken.isBlank();
    }

    private record RepoExtras(
            Map<String, Long> languages,
            String readmeContent,
            boolean hasTests,
            boolean hasCi,
            boolean hasDocker,
            boolean hasLicenseFile
    ) {}

    private record GraphQlSignals(
            boolean exact,
            Set<String> pinnedRepoNames,
            List<ActivityMonth> monthlyCommits,
            int totalCommits
    ) {
        static GraphQlSignals empty() {
            return new GraphQlSignals(false, Set.of(), List.of(), 0);
        }
    }
}
