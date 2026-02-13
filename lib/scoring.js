/**
 * GitHub Portfolio Scoring Engine
 * Calculates 0-100 score across multiple dimensions
 */

export function calculatePortfolioScore(githubData) {
  const {
    repos = [],
    languages = [],
    activity = [],
    pinnedRepos = [],
    readmeQuality = {},
    commitHistory = []
  } = githubData;

  // 1. Documentation Quality (20%)
  const docScore = calculateDocumentationScore(repos, readmeQuality);
  const docWeight = 0.2;

  // 2. Code Quality & Structure (20%)
  const codeScore = calculateCodeQualityScore(repos, languages);
  const codeWeight = 0.2;

  // 3. Activity Consistency (15%)
  const activityScore = calculateActivityScore(activity, commitHistory);
  const activityWeight = 0.15;

  // 4. Project Impact (15%)
  const impactScore = calculateImpactScore(repos);
  const impactWeight = 0.15;

  // 5. Technical Depth (15%)
  const depthScore = calculateTechnicalDepthScore(repos, languages);
  const depthWeight = 0.15;

  // 6. Repository Organization (15%)
  const orgScore = calculateOrganizationScore(repos, pinnedRepos);
  const orgWeight = 0.15;

  // Weighted total
  const totalScore =
    docScore * docWeight +
    codeScore * codeWeight +
    activityScore * activityWeight +
    impactScore * impactWeight +
    depthScore * depthWeight +
    orgScore * orgWeight;

  return {
    score: Math.round(totalScore),
    breakdown: {
      documentation: Math.round(docScore),
      codeQuality: Math.round(codeScore),
      activity: Math.round(activityScore),
      impact: Math.round(impactScore),
      technicalDepth: Math.round(depthScore),
      organization: Math.round(orgScore)
    }
  };
}

function calculateDocumentationScore(repos, readmeQuality) {
  if (repos.length === 0) return 0;

  let score = 0;
  let totalRepos = 0;

  repos.forEach((repo) => {
    totalRepos++;
    let repoScore = 0;

    // README presence (40 points)
    if (repo.readme && repo.readme.length > 100) {
      repoScore += 40;
    } else if (repo.readme) {
      repoScore += 20;
    }

    // Description quality (30 points)
    if (repo.description && repo.description.length > 20) {
      repoScore += 30;
    } else if (repo.description) {
      repoScore += 15;
    }

    // Setup instructions / screenshots (30 points)
    const readmeLower = (repo.readme || "").toLowerCase();
    if (
      readmeLower.includes("install") ||
      readmeLower.includes("setup") ||
      readmeLower.includes("getting started") ||
      readmeLower.includes("screenshot") ||
      readmeLower.includes("demo")
    ) {
      repoScore += 30;
    }

    score += repoScore;
  });

  return Math.min(100, (score / totalRepos) * (totalRepos / Math.max(totalRepos, 5)));
}

function calculateCodeQualityScore(repos, languages) {
  if (repos.length === 0) return 0;

  let score = 0;
  const totalRepos = repos.length;

  repos.forEach((repo) => {
    let repoScore = 0;

    // Folder structure (30 points) - assume good if has multiple files
    if (repo.size > 1000) {
      repoScore += 30;
    } else if (repo.size > 100) {
      repoScore += 15;
    }

    // Language diversity (25 points)
    if (languages.length >= 5) {
      repoScore += 25;
    } else if (languages.length >= 3) {
      repoScore += 15;
    } else if (languages.length >= 1) {
      repoScore += 8;
    }

    // Best practices indicators (45 points)
    const hasTests = repo.name.toLowerCase().includes("test") || repo.topics?.includes("testing");
    const hasCI = repo.topics?.some((t) => t.includes("ci") || t.includes("github-actions"));
    const hasLicense = repo.license !== null;

    if (hasTests) repoScore += 15;
    if (hasCI) repoScore += 15;
    if (hasLicense) repoScore += 15;

    score += Math.min(100, repoScore);
  });

  return score / totalRepos;
}

function calculateActivityScore(activity, commitHistory) {
  if (activity.length === 0) return 0;

  let score = 0;

  // Consistency (50 points)
  const monthsWithActivity = activity.filter((m) => m.commits > 0).length;
  const consistencyRatio = monthsWithActivity / Math.max(activity.length, 1);
  score += consistencyRatio * 50;

  // Frequency (30 points)
  const avgCommits = activity.reduce((sum, m) => sum + (m.commits || 0), 0) / activity.length;
  if (avgCommits >= 20) {
    score += 30;
  } else if (avgCommits >= 10) {
    score += 20;
  } else if (avgCommits >= 5) {
    score += 10;
  }

  // Recency (20 points)
  const lastMonth = activity[activity.length - 1];
  if (lastMonth && lastMonth.commits > 0) {
    score += 20;
  } else if (activity.length >= 2 && activity[activity.length - 2].commits > 0) {
    score += 10;
  }

  return Math.min(100, score);
}

function calculateImpactScore(repos) {
  if (repos.length === 0) return 0;

  let score = 0;
  const totalRepos = repos.length;

  repos.forEach((repo) => {
    let repoScore = 0;

    // Stars (40 points)
    if (repo.stargazers_count >= 100) {
      repoScore += 40;
    } else if (repo.stargazers_count >= 50) {
      repoScore += 30;
    } else if (repo.stargazers_count >= 10) {
      repoScore += 20;
    } else if (repo.stargazers_count > 0) {
      repoScore += 10;
    }

    // Forks (30 points)
    if (repo.forks_count >= 20) {
      repoScore += 30;
    } else if (repo.forks_count >= 10) {
      repoScore += 20;
    } else if (repo.forks_count >= 5) {
      repoScore += 15;
    } else if (repo.forks_count > 0) {
      repoScore += 8;
    }

    // Real-world indicators (30 points)
    const nameLower = repo.name.toLowerCase();
    const descLower = (repo.description || "").toLowerCase();
    const isRealWorld =
      !nameLower.includes("tutorial") &&
      !nameLower.includes("practice") &&
      !nameLower.includes("learning") &&
      (descLower.includes("app") ||
        descLower.includes("api") ||
        descLower.includes("web") ||
        descLower.includes("mobile") ||
        repo.stargazers_count > 5);

    if (isRealWorld) {
      repoScore += 30;
    }

    score += Math.min(100, repoScore);
  });

  return score / totalRepos;
}

function calculateTechnicalDepthScore(repos, languages) {
  if (repos.length === 0) return 0;

  let score = 0;

  // Tech stack variety (40 points)
  const uniqueLanguages = new Set();
  repos.forEach((repo) => {
    if (repo.language) uniqueLanguages.add(repo.language);
  });

  if (uniqueLanguages.size >= 5) {
    score += 40;
  } else if (uniqueLanguages.size >= 3) {
    score += 25;
  } else if (uniqueLanguages.size >= 1) {
    score += 15;
  }

  // Advanced projects (60 points)
  let advancedCount = 0;
  repos.forEach((repo) => {
    const descLower = (repo.description || "").toLowerCase();
    const nameLower = repo.name.toLowerCase();
    const topics = (repo.topics || []).map((t) => t.toLowerCase());

    const isAdvanced =
      descLower.includes("api") ||
      descLower.includes("database") ||
      descLower.includes("ai") ||
      descLower.includes("machine learning") ||
      descLower.includes("blockchain") ||
      descLower.includes("docker") ||
      descLower.includes("kubernetes") ||
      topics.some((t) => t.includes("api") || t.includes("database") || t.includes("ai")) ||
      repo.stargazers_count > 20;

    if (isAdvanced) advancedCount++;
  });

  const advancedRatio = advancedCount / Math.max(repos.length, 1);
  score += advancedRatio * 60;

  return Math.min(100, score);
}

function calculateOrganizationScore(repos, pinnedRepos) {
  if (repos.length === 0) return 0;

  let score = 0;

  // Pinned repos quality (40 points)
  if (pinnedRepos.length >= 4) {
    score += 40;
  } else if (pinnedRepos.length >= 2) {
    score += 25;
  } else if (pinnedRepos.length >= 1) {
    score += 15;
  }

  // Naming conventions (30 points)
  let goodNames = 0;
  repos.forEach((repo) => {
    const name = repo.name.toLowerCase();
    if (
      name.length >= 3 &&
      name.length <= 30 &&
      !name.includes(" ") &&
      !name.match(/^[0-9]/)
    ) {
      goodNames++;
    }
  });

  const namingRatio = goodNames / Math.max(repos.length, 1);
  score += namingRatio * 30;

  // Completion ratio (30 points)
  const completedRepos = repos.filter(
    (repo) => !repo.archived && repo.size > 100 && (repo.description || repo.readme)
  ).length;
  const completionRatio = completedRepos / Math.max(repos.length, 1);
  score += completionRatio * 30;

  return Math.min(100, score);
}
