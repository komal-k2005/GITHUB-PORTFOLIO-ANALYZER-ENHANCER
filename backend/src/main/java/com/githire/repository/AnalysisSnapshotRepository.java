package com.githire.repository;

import com.githire.entity.AnalysisSnapshot;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AnalysisSnapshotRepository extends JpaRepository<AnalysisSnapshot, Long> {
    List<AnalysisSnapshot> findTop20ByUsernameIgnoreCaseOrderByAnalyzedAtDesc(String username);
}
