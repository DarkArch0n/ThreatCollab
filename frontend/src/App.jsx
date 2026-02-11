import { useState, useEffect } from 'react';
import ArtifactForm from './components/ArtifactForm';
import ArtifactList from './components/ArtifactList';
import { getArtifacts, createArtifact } from './api/artifacts';
import './App.css';

function App() {
  const [artifacts, setArtifacts] = useState([]);
  const [selectedArtifact, setSelectedArtifact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadArtifacts();
  }, []);

  const loadArtifacts = async () => {
    try {
      setLoading(true);
      const data = await getArtifacts();
      setArtifacts(data);
      setError(null);
    } catch (err) {
      setError('Failed to load artifacts. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (artifactData) => {
    const newArtifact = await createArtifact(artifactData);
    setArtifacts((prev) => [newArtifact, ...prev]);
    return newArtifact;
  };

  const handleSelect = (artifact) => {
    setSelectedArtifact(artifact.id === selectedArtifact?.id ? null : artifact);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">🎯</span>
          <h1>ThreatCollab</h1>
        </div>
        <p className="tagline">Threat Intel Sharing & Collaboration Platform</p>
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner">
            <span>⚠️</span> {error}
            <button onClick={loadArtifacts}>Retry</button>
          </div>
        )}

        <div className="content-grid">
          <div className="form-section">
            <ArtifactForm onSubmit={handleSubmit} />
          </div>

          <div className="list-section">
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading artifacts...</p>
              </div>
            ) : (
              <ArtifactList
                artifacts={artifacts}
                onSelect={handleSelect}
                selectedId={selectedArtifact?.id}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>ThreatCollab - Collaborate. Hunt. Respond.</p>
      </footer>
    </div>
  );
}

export default App;
