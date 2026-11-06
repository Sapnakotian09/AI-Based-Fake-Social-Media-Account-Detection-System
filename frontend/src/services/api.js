const API_BASE = "http://localhost:8000/api";

export async function fetchDashboardStats() {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error("Failed to load dashboard statistics.");
  return res.json();
}

export async function analyzeSingleAccount(payload) {
  const res = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Account analysis failed.");
  }
  return res.json();
}

export async function uploadBatchCSV(file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/analyze/batch`, {
    method: "POST",
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Batch CSV processing failed.");
  }
  return res.json();
}

export async function fetchAccounts(params = {}) {
  const url = new URL(`${API_BASE}/accounts`);
  if (params.risk_category) url.searchParams.append("risk_category", params.risk_category);
  if (params.review_status) url.searchParams.append("review_status", params.review_status);
  if (params.search) url.searchParams.append("search", params.search);
  if (params.limit) url.searchParams.append("limit", params.limit);
  
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch accounts list.");
  return res.json();
}

export async function fetchAccountDetail(accountId) {
  const res = await fetch(`${API_BASE}/accounts/${accountId}`);
  if (!res.ok) throw new Error("Failed to load account details.");
  return res.json();
}

export async function updateAccountReview(accountId, reviewStatus, moderatorNotes = "") {
  const res = await fetch(`${API_BASE}/review/${accountId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ review_status: reviewStatus, moderator_notes: moderatorNotes })
  });
  if (!res.ok) throw new Error("Failed to update moderator review status.");
  return res.json();
}

export async function fetchNetworkGraph(similarityThreshold = 0.70) {
  const res = await fetch(`${API_BASE}/network?similarity_threshold=${similarityThreshold}`);
  if (!res.ok) throw new Error("Failed to load coordinated network graph.");
  return res.json();
}

export async function resetDemoData() {
  const res = await fetch(`${API_BASE}/stats/reset-demo`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to reset demonstration data.");
  return res.json();
}

