package com.githire.controller;

import com.githire.dto.AnalysisHistoryItem;
import com.githire.dto.AnalysisResponse;
import com.githire.dto.AnalyzeRequest;
import com.githire.dto.ProfileReadmeRequest;
import com.githire.dto.ProfileReadmeResponse;
import com.githire.dto.ReadmeGenerateResponse;
import com.githire.dto.RepoReadmeRequest;
import com.githire.dto.RoleDefinitionDto;
import com.githire.service.AnalysisService;
import com.githire.service.EnhancerService;
import com.githire.service.OpenAiClientService;
import com.githire.service.RoleMatchService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AnalysisController {

    private final AnalysisService analysisService;
    private final RoleMatchService roleMatchService;
    private final EnhancerService enhancerService;
    private final OpenAiClientService openAiClient;

    public AnalysisController(
            AnalysisService analysisService,
            RoleMatchService roleMatchService,
            EnhancerService enhancerService,
            OpenAiClientService openAiClient
    ) {
        this.analysisService = analysisService;
        this.roleMatchService = roleMatchService;
        this.enhancerService = enhancerService;
        this.openAiClient = openAiClient;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "ok",
                "aiConfigured", openAiClient.isConfigured()
        );
    }

    @GetMapping("/roles")
    public List<RoleDefinitionDto> listRoles() {
        return roleMatchService.listRoles();
    }

    @PostMapping("/analyze")
    public AnalysisResponse analyze(@Valid @RequestBody AnalyzeRequest request) {
        return analysisService.analyze(request);
    }

    @GetMapping("/history/{username}")
    public List<AnalysisHistoryItem> history(@PathVariable String username) {
        return analysisService.getHistory(username);
    }

    @PostMapping("/enhance/repo-readme")
    public ReadmeGenerateResponse enhanceRepoReadme(@Valid @RequestBody RepoReadmeRequest request) {
        return enhancerService.generateRepoReadme(request);
    }

    @PostMapping("/enhance/profile-readme")
    public ProfileReadmeResponse enhanceProfileReadme(@Valid @RequestBody ProfileReadmeRequest request) {
        return enhancerService.generateProfileReadme(request);
    }
}
