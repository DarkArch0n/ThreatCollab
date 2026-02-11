const API_BASE = 'http://localhost:3001/api';

export async function getArtifacts() {
  const response = await fetch(`${API_BASE}/artifacts`);
  if (!response.ok) throw new Error('Failed to fetch artifacts');
  return response.json();
}

export async function getArtifact(id) {
  const response = await fetch(`${API_BASE}/artifacts/${id}`);
  if (!response.ok) throw new Error('Failed to fetch artifact');
  return response.json();
}

export async function createArtifact(artifact) {
  const response = await fetch(`${API_BASE}/artifacts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(artifact),
  });
  if (!response.ok) throw new Error('Failed to create artifact');
  return response.json();
}

export async function updateArtifact(id, artifact) {
  const response = await fetch(`${API_BASE}/artifacts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(artifact),
  });
  if (!response.ok) throw new Error('Failed to update artifact');
  return response.json();
}

export async function deleteArtifact(id) {
  const response = await fetch(`${API_BASE}/artifacts/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete artifact');
}

export async function getCorrelations() {
  const response = await fetch(`${API_BASE}/correlations`);
  if (!response.ok) throw new Error('Failed to fetch correlations');
  return response.json();
}
