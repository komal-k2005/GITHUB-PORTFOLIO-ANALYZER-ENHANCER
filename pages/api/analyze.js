import { fetchGitHubProfile } from "@/lib/github";
import { calculatePortfolioScore } from "@/lib/scoring";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { username, compareUsername } = req.body;

  if (!username) {
    return res.status(400).json({ error: "GitHub username is required" });
  }

  try {
    // Get GitHub token from environment (optional, increases rate limits)
    const githubToken = process.env.GITHUB_TOKEN || null;

    // Fetch GitHub data
    const githubData = await fetchGitHubProfile(username, githubToken);

    // Calculate score
    const scoreResult = calculatePortfolioScore(githubData);

    // Prepare summary
    const summary = {
      repoCount: githubData.repos.length,
      pinnedCount: githubData.pinnedRepos.length,
      totalStars: githubData.repos.reduce((sum, r) => sum + r.stargazers_count, 0),
      totalForks: githubData.repos.reduce((sum, r) => sum + r.forks_count, 0),
      primaryLanguages: githubData.languages.slice(0, 5),
      languages: githubData.languages,
      activity: githubData.activity,
      lastActive: githubData.repos[0]?.updated_at || null,
      avgCommitsPerMonth:
        githubData.activity.reduce((sum, m) => sum + m.commits, 0) /
        Math.max(githubData.activity.length, 1)
    };

    // Generate AI feedback
    const aiFeedback = await generateAIFeedback(
      username,
      scoreResult,
      summary,
      githubData,
      compareUsername
    );

    // Handle comparison if requested
    let comparison = null;
    if (compareUsername) {
      try {
        const compareData = await fetchGitHubProfile(compareUsername, githubToken);
        const compareScore = calculatePortfolioScore(compareData);
        comparison = await generateComparisonFeedback(
          username,
          scoreResult.score,
          compareUsername,
          compareScore.score,
          summary,
          compareData
        );
      } catch (err) {
        console.error("Comparison failed:", err);
        // Continue without comparison
      }
    }

    return res.status(200).json({
      username,
      score: scoreResult.score,
      breakdown: scoreResult.breakdown,
      summary,
      aiFeedback,
      comparison
    });
  } catch (error) {
    console.error("Analysis error:", error);
    return res.status(500).json({
      error: error.message || "Failed to analyze GitHub profile"
    });
  }
}

async function generateAIFeedback(username, scoreResult, summary, githubData, compareUsername) {
  // If OpenAI API key is available, use it
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!openaiKey) {
    // Fallback to rule-based feedback
    return generateRuleBasedFeedback(scoreResult, summary, githubData);
  }

  try {
    const prompt = `You are a senior FAANG tech recruiter reviewing the GitHub profile of "${username}".

Portfolio Score: ${scoreResult.score}/100

Score Breakdown:
- Documentation Quality: ${scoreResult.breakdown.documentation}/100
- Code Quality & Structure: ${scoreResult.breakdown.codeQuality}/100
- Activity Consistency: ${scoreResult.breakdown.activity}/100
- Project Impact: ${scoreResult.breakdown.impact}/100
- Technical Depth: ${scoreResult.breakdown.technicalDepth}/100
- Repository Organization: ${scoreResult.breakdown.organization}/100

Profile Summary:
- Total Repositories: ${summary.repoCount}
- Total Stars: ${summary.totalStars}
- Total Forks: ${summary.totalForks}
- Primary Languages: ${summary.primaryLanguages.map((l) => l.name).join(", ")}
- Average Commits/Month: ${summary.avgCommitsPerMonth.toFixed(1)}

Top Repositories:
${githubData.repos
  .slice(0, 5)
  .map(
    (r, i) =>
      `${i + 1}. ${r.name} - ${r.description || "No description"} (${r.stargazers_count} stars, ${r.forks_count} forks)`
  )
  .join("\n")}

Provide detailed recruiter feedback in the following JSON format:
{
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2", "weakness3"],
  "redFlags": ["red flag 1", "red flag 2"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3", "improvement 4", "improvement 5"],
  "roadmap": "A detailed 30-day improvement roadmap with specific actionable steps..."
}

Be honest, constructive, and specific. Focus on what recruiters at top tech companies look for.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a senior FAANG tech recruiter with 10+ years of experience evaluating developer portfolios. Provide honest, constructive feedback."
          },
          { role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 1500
      })
    });

    if (!response.ok) {
      throw new Error("OpenAI API error");
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    try {
      const feedback = JSON.parse(content);
      return feedback;
    } catch {
      // If JSON parsing fails, extract structured data from text
      return parseFeedbackFromText(content);
    }
  } catch (error) {
    console.error("OpenAI error:", error);
    return generateRuleBasedFeedback(scoreResult, summary, githubData);
  }
}

function generateRuleBasedFeedback(scoreResult, summary, githubData) {
  const strengths = [];
  const weaknesses = [];
  const redFlags = [];
  const improvements = [];

  // Strengths
  if (scoreResult.breakdown.documentation >= 70) {
    strengths.push("Strong documentation quality across repositories");
  }
  if (summary.totalStars > 50) {
    strengths.push(`Impressive project impact with ${summary.totalStars} total stars`);
  }
  if (summary.primaryLanguages.length >= 3) {
    strengths.push(`Good technical diversity with ${summary.primaryLanguages.length} primary languages`);
  }
  if (scoreResult.breakdown.activity >= 70) {
    strengths.push("Consistent commit activity shows dedication");
  }
  if (githubData.pinnedRepos.length >= 4) {
    strengths.push("Well-organized profile with multiple pinned repositories");
  }

  // Weaknesses
  if (scoreResult.breakdown.documentation < 50) {
    weaknesses.push("Documentation needs improvement - add detailed READMEs with setup instructions");
  }
  if (summary.repoCount < 5) {
    weaknesses.push(`Limited project portfolio (${summary.repoCount} repos) - build more real-world projects`);
  }
  if (scoreResult.breakdown.impact < 50) {
    weaknesses.push("Low project impact - focus on building projects that solve real problems");
  }
  if (scoreResult.breakdown.activity < 50) {
    weaknesses.push("Inconsistent activity - commit regularly to show ongoing development");
  }
  if (summary.primaryLanguages.length < 2) {
    weaknesses.push("Limited language diversity - explore different tech stacks");
  }

  // Red Flags
  if (summary.repoCount === 0) {
    redFlags.push("No public repositories - recruiters can't evaluate your code");
  }
  if (scoreResult.breakdown.documentation < 30 && summary.repoCount > 0) {
    redFlags.push("Missing READMEs - this is a major red flag for recruiters");
  }
  if (scoreResult.breakdown.activity < 30) {
    redFlags.push("No recent activity - profile appears inactive");
  }
  if (githubData.repos.every((r) => r.fork)) {
    redFlags.push("Only forked repositories - no original projects");
  }

  // Improvements
  improvements.push("Add comprehensive READMEs to all repositories with setup instructions, screenshots, and demo links");
  improvements.push(`Build ${Math.max(2, 5 - summary.repoCount)} more real-world projects that solve actual problems`);
  improvements.push("Increase commit frequency - aim for at least 10-15 commits per month");
  improvements.push("Pin your best 4-6 repositories to showcase your top work");
  improvements.push("Add project descriptions and use relevant topics/tags to improve discoverability");

  return {
    strengths: strengths.length > 0 ? strengths : ["Profile shows potential - keep building!"],
    weaknesses: weaknesses.length > 0 ? weaknesses : ["Continue improving documentation and project quality"],
    redFlags: redFlags.length > 0 ? redFlags : [],
    improvements,
    roadmap: `30-Day Improvement Plan:
Week 1: Add READMEs to all existing repos with setup instructions
Week 2: Start 1-2 new projects that solve real problems
Week 3: Improve code quality - add tests, CI/CD, and better structure
Week 4: Optimize profile - pin best repos, add descriptions, increase activity

Focus areas: ${scoreResult.breakdown.documentation < 50 ? "Documentation" : ""} ${scoreResult.breakdown.impact < 50 ? "Project Impact" : ""} ${scoreResult.breakdown.activity < 50 ? "Activity Consistency" : ""}`
  };
}

function parseFeedbackFromText(text) {
  // Simple extraction if JSON parsing fails
  return generateRuleBasedFeedback(null, null, null);
}

async function generateComparisonFeedback(
  username1,
  score1,
  username2,
  score2,
  summary1,
  githubData2
) {
  const summary2 = {
    repoCount: githubData2.repos.length,
    totalStars: githubData2.repos.reduce((sum, r) => sum + r.stargazers_count, 0)
  };

  return `Profile Comparison: ${username1} vs ${username2}

Score: ${username1} (${score1}/100) vs ${username2} (${score2}/100)
Repositories: ${username1} (${summary1.repoCount}) vs ${username2} (summary2.repoCount)
Stars: ${username1} (${summary1.totalStars}) vs ${username2} (${summary2.totalStars})

${score1 > score2 ? `${username1} has a stronger portfolio overall.` : `${username2} has a stronger portfolio overall.`}
${Math.abs(score1 - score2) < 10 ? "Both profiles are competitive and interview-ready." : "There's a significant gap - focus on the areas where you're behind."}`;
}
