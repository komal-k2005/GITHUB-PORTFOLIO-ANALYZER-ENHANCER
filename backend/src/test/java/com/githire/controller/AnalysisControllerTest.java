package com.githire.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.githire.dto.ActivityMonth;
import com.githire.dto.LanguageStat;
import com.githire.dto.ProfileUserDto;
import com.githire.model.GitHubProfileData;
import com.githire.model.GitHubRepoData;
import com.githire.service.GitHubClientService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:githiretest;DB_CLOSE_DELAY=-1",
        "githire.openai.api-key="
})
@AutoConfigureMockMvc
class AnalysisControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GitHubClientService gitHubClientService;

    @Test
    void healthAndRolesEndpointsWork() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"))
                .andExpect(jsonPath("$.aiConfigured").value(false));

        mockMvc.perform(get("/api/roles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("backend-java"));
    }

    @Test
    void analyzeAndEnhanceEndpointsReturnFullAnalysisAndPersistHistory() throws Exception {
        GitHubProfileData alice = sampleProfile("alice", 30);
        GitHubProfileData bob = sampleProfile("bob", 10);

        when(gitHubClientService.normalizeUsername("https://github.com/alice?tab=repositories")).thenReturn("alice");
        when(gitHubClientService.normalizeUsername("alice")).thenReturn("alice");
        when(gitHubClientService.normalizeUsername("bob")).thenReturn("bob");
        when(gitHubClientService.fetchProfile("alice")).thenReturn(alice);
        when(gitHubClientService.fetchProfile("bob")).thenReturn(bob);

        mockMvc.perform(post("/api/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "https://github.com/alice?tab=repositories",
                                  "compareUsername": "bob",
                                  "targetRole": "backend-java"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("alice"))
                .andExpect(jsonPath("$.breakdown.documentation").isNumber())
                .andExpect(jsonPath("$.repoAudits[0].name").value("spring-api"))
                .andExpect(jsonPath("$.aiFeedback.aiPowered").value(false))
                .andExpect(jsonPath("$.roleMatch.roleId").value("backend-java"))
                .andExpect(jsonPath("$.comparison.compareUsername").value("bob"))
                .andExpect(jsonPath("$.history.length()").value(1));

        mockMvc.perform(post("/api/enhance/repo-readme")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "alice",
                                  "repoName": "spring-api",
                                  "description": "Order API",
                                  "language": "Java",
                                  "hasTests": true,
                                  "hasCi": false,
                                  "hasDocker": true,
                                  "hasLicense": true
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.aiPowered").value(false))
                .andExpect(jsonPath("$.markdown").value(org.hamcrest.Matchers.containsString("# spring-api")));
    }

    @Test
    void analyzeRejectsBlankUsername() throws Exception {
        mockMvc.perform(post("/api/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "username": "" }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    private GitHubProfileData sampleProfile(String login, int stars) {
        GitHubRepoData repo = new GitHubRepoData(
                "spring-api",
                "https://github.com/" + login + "/spring-api",
                "Spring Boot REST API platform",
                "Java",
                stars,
                4,
                900,
                "2026-12-01T00:00:00Z",
                "https://demo.example.com",
                List.of("java", "spring-boot", "api"),
                false,
                false,
                true,
                true,
                "# Spring API\n\n## Setup\nInstall and run with Maven.".repeat(8),
                true,
                true,
                true
        );
        return new GitHubProfileData(
                new ProfileUserDto(login, login, "", "Backend Engineer", "", "", "", 20, 5, 1, "https://github.com/" + login),
                List.of(repo),
                List.of(repo),
                List.of(new LanguageStat("Java", 50000, 100)),
                List.of(new ActivityMonth("Nov 2026", 12), new ActivityMonth("Dec 2026", 18)),
                30,
                true
        );
    }
}
