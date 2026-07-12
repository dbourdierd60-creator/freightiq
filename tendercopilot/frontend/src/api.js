const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3002";

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export async function listTenders() {
  return handle(await fetch(`${API_BASE}/api/tenders`));
}

export async function getTender(id) {
  return handle(await fetch(`${API_BASE}/api/tenders/${id}`));
}

export async function createTender({ title, pliegoFile }) {
  const form = new FormData();
  form.append("title", title || "");
  form.append("pliego", pliegoFile);
  return handle(await fetch(`${API_BASE}/api/tenders`, { method: "POST", body: form }));
}

export async function uploadDocuments(id, files) {
  const form = new FormData();
  [...files].forEach((f) => form.append("documents", f));
  return handle(await fetch(`${API_BASE}/api/tenders/${id}/documents`, { method: "POST", body: form }));
}

export async function analyzePliego(id) {
  return handle(await fetch(`${API_BASE}/api/tenders/${id}/analyze`, { method: "POST" }));
}

export async function checkCompliance(id) {
  return handle(await fetch(`${API_BASE}/api/tenders/${id}/compliance`, { method: "POST" }));
}

export async function computeCosting(id, input) {
  return handle(
    await fetch(`${API_BASE}/api/tenders/${id}/costing`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
  );
}

export async function generateDrafts(id) {
  return handle(await fetch(`${API_BASE}/api/tenders/${id}/drafts`, { method: "POST" }));
}
