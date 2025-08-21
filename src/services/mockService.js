const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:3000';

export async function fetchMockOffres({ q, category } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  const res = await fetch(`${API_BASE}/mock/offres?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to load offres');
  return res.json();
}

export async function simulateVente(payload) {
  const res = await fetch(`${API_BASE}/mock/vente`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to simulate vente');
  return res.json();
}

export async function fetchParticipants() {
  const res = await fetch(`${API_BASE}/api/participants`);
  if (!res.ok) throw new Error('Failed to load participants');
  return res.json();
}

export async function fetchCriteres() {
  const res = await fetch(`${API_BASE}/api/criteres`);
  if (!res.ok) throw new Error('Failed to load critères');
  return res.json();
}

export async function fetchMockLog() {
  const res = await fetch(`${API_BASE}/mock/log`);
  if (!res.ok) throw new Error('Failed to load mock log');
  return res.json();
}
