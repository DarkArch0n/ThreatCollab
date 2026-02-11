import './ArtifactList.css';

const SEVERITY_COLORS = {
  critical: '#dc2626',
  high: '#ea580c',
  medium: '#ca8a04',
  low: '#16a34a',
  info: '#2563eb',
};

const TYPE_ICONS = {
  ip: '🌐',
  domain: '🔗',
  url: '🔗',
  md5: '#️⃣',
  sha1: '#️⃣',
  sha256: '#️⃣',
  email: '📧',
  filename: '📄',
  filepath: '📁',
  registry: '🗝️',
  process: '⚙️',
  cve: '🛡️',
  user: '👤',
  other: '📌',
};

export default function ArtifactList({ artifacts, onSelect, selectedId }) {
  if (artifacts.length === 0) {
    return (
      <div className="artifact-list empty">
        <div className="empty-state">
          <span className="empty-icon">📭</span>
          <p>No artifacts yet</p>
          <span className="empty-hint">Add your first artifact to get started</span>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const parseTags = (tags) => {
    if (!tags) return [];
    try {
      return JSON.parse(tags);
    } catch {
      return [];
    }
  };

  return (
    <div className="artifact-list">
      <h2>Artifacts ({artifacts.length})</h2>
      <div className="artifacts-container">
        {artifacts.map((artifact) => (
          <div
            key={artifact.id}
            className={`artifact-card ${selectedId === artifact.id ? 'selected' : ''}`}
            onClick={() => onSelect?.(artifact)}
          >
            <div className="artifact-header">
              <span className="artifact-type-icon">{TYPE_ICONS[artifact.type] || '📌'}</span>
              <span className="artifact-type">{artifact.type.toUpperCase()}</span>
              <span
                className="artifact-severity"
                style={{ backgroundColor: SEVERITY_COLORS[artifact.severity] }}
              >
                {artifact.severity}
              </span>
            </div>
            <div className="artifact-value">{artifact.value}</div>
            {artifact.description && (
              <div className="artifact-description">{artifact.description}</div>
            )}
            <div className="artifact-footer">
              {artifact.source && (
                <span className="artifact-source">📍 {artifact.source}</span>
              )}
              <span className="artifact-date">{formatDate(artifact.created_at)}</span>
            </div>
            {parseTags(artifact.tags).length > 0 && (
              <div className="artifact-tags">
                {parseTags(artifact.tags).map((tag, i) => (
                  <span key={i} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
