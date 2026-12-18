package com.githire.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(
        name = "analysis_snapshots",
        indexes = @Index(name = "idx_username_analyzed", columnList = "username, analyzedAt")
)
public class AnalysisSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String username;

    @Column(nullable = false)
    private int score;

    @Column(length = 80)
    private String targetRole;

    @Column(nullable = false)
    private Instant analyzedAt;

    protected AnalysisSnapshot() {}

    public AnalysisSnapshot(String username, int score, String targetRole, Instant analyzedAt) {
        this.username = username.toLowerCase();
        this.score = score;
        this.targetRole = targetRole;
        this.analyzedAt = analyzedAt;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public int getScore() {
        return score;
    }

    public String getTargetRole() {
        return targetRole;
    }

    public Instant getAnalyzedAt() {
        return analyzedAt;
    }
}
