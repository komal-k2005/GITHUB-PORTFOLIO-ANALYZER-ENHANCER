const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(message);
  }

  return res.json();
}

export function fetchRoles() {
  return request("/roles");
}

export function analyzeProfile(payload) {
  return request("/analyze", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function generateRepoReadme(payload) {
  return request("/enhance/repo-readme", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function generateProfileReadme(payload) {
  return request("/enhance/profile-readme", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
