/**
 * GitHub API Integration
 * Fetches user profile data, repos, languages, activity, etc.
 */

const GITHUB_API_BASE = "https://api.github.com";

export async function fetchGitHubProfile(username, token = null) {
  const headers = {
    Accept: "application/vnd.github.v3+json"
  };

  if (token) {
    headers.Authorization = `token ${token}`;
  }

  try {
    // Fetch user profile
    const userRes = await fetch(`${GITHUB_API_BASE}/users/${username}`, { headers });
    if (!userRes.ok) {
      if (userRes.status === 404) {
        throw new Error(`GitHub user "${username}" not found`);
      }
      throw new Error(`GitHub API error: ${userRes.statusText}`);
    }
    const user = await userRes.json();

    // Fetch repositories
    const reposRes = await fetch(`${GITHUB_API_BASE}/users/${username}/repos?per_page=100&sort=updated`, {
      headers
    });
    if (!reposRes.ok) {
      throw new Error("Failed to fetch repositories");
    }
    const repos = await reposRes.json();

    // Fetch pinned repositories (approximate via most starred)
    const pinnedRepos = repos
      .filter((r) => !r.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 6);

    // Fetch languages for each repo (sample top repos)
    const topRepos = repos.slice(0, 10);
    const languagesMap = {};

    for (const repo of topRepos) {
      try {
        const langRes = await fetch(`${GITHUB_API_BASE}/repos/${username}/${repo.name}/languages`, {
          headers
        });
        if (langRes.ok) {
          const langs = await langRes.json();
          Object.entries(langs).forEach(([lang, bytes]) => {
            languagesMap[lang] = (languagesMap[lang] || 0) + bytes;
          });
        }
      } catch (err) {
        // Skip if language fetch fails
      }
    }

    // Calculate language percentages
    const totalBytes = Object.values(languagesMap).reduce((sum, b) => sum + b, 0);
    const languages = Object.entries(languagesMap)
      .map(([name, bytes]) => ({
        name,
        bytes,
        percentage: totalBytes > 0 ? Math.round((bytes / totalBytes) * 100) : 0
      }))
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 10);

    // Fetch READMEs for top repos
    const readmeQuality = {};
    for (const repo of topRepos.slice(0, 5)) {
      try {
        const readmeRes = await fetch(
          `${GITHUB_API_BASE}/repos/${username}/${repo.name}/readme`,
          { headers }
        );
        if (readmeRes.ok) {
          const readmeData = await readmeRes.json();
          const content = Buffer.from(readmeData.content, "base64").toString("utf-8");
          readmeQuality[repo.name] = content.length;
        }
      } catch (err) {
        // Skip if README fetch fails
      }
    }

    // Calculate activity (approximate from repo update dates)
    const activity = calculateActivityFromRepos(repos);

    // Calculate commit history (approximate)
    const commitHistory = calculateCommitHistory(repos);

    return {
      user,
      repos: repos.filter((r) => !r.fork), // Exclude forks for analysis
      pinnedRepos,
      languages,
      activity,
      commitHistory,
      readmeQuality
    };
  } catch (error) {
    throw error;
  }
}

function calculateActivityFromRepos(repos) {
  const months = [];
  const now = new Date();

  // Generate last 12 months
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      month: date.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      commits: 0
    });
  }

  // Approximate commits from repo update dates
  repos.forEach((repo) => {
    const updated = new Date(repo.updated_at);
    const monthIndex = months.findIndex(
      (m) =>
        new Date(m.month).getMonth() === updated.getMonth() &&
        new Date(m.month).getFullYear() === updated.getFullYear()
    );

    if (monthIndex >= 0) {
      // Rough estimate: more stars/activity = more commits
      months[monthIndex].commits += Math.max(1, Math.floor(repo.stargazers_count / 5) + 1);
    }
  });

  return months;
}

function calculateCommitHistory(repos) {
  // Simplified commit history approximation
  return repos.map((repo) => ({
    repo: repo.name,
    lastCommit: repo.updated_at,
    commits: Math.max(0, repo.stargazers_count * 2 + repo.forks_count)
  }));
}
