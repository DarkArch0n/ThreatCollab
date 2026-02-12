import { useState, useEffect } from 'react';
import { getArtifacts } from '../api/artifacts';
import './TimelineViewer.css';

export default function TimelineViewer() {
  const [artifacts, setArtifacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('visual'); // 'visual' or 'flat'
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadArtifacts();
  }, []);

  const loadArtifacts = async () => {
    try {
      setLoading(true);
      const data = await getArtifacts();
      // Filter for approved artifacts only and sort by timestamp
      const approved = data.filter(a => a.severity === 'approved');
      const sorted = approved.sort((a, b) => {
        const dateA = new Date(a.timestamp || a.created_at);
        const dateB = new Date(b.timestamp || b.created_at);
        return dateA - dateB;
      });
      setArtifacts(sorted);
    } catch (err) {
      console.error('Failed to load artifacts:', err);
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      network_connection: '#89b4fa',
      file_creation: '#a6e3a1',
      process_creation: '#fab387',
      registry_operation: '#cba6f7',
      named_pipe_operation: '#f5c2e7',
    };
    return colors[type] || '#cdd6f4';
  };

  const getTypeIcon = (type) => {
    const icons = {
      network_connection: '🌐',
      file_creation: '📄',
      process_creation: '⚙️',
      registry_operation: '🗝️',
      named_pipe_operation: '🔗',
    };
    return icons[type] || '📌';
  };

  const formatTimestamp = (ts) => {
    if (!ts) return 'No timestamp';
    const date = new Date(ts);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }) + ' UTC';
  };

  const filteredArtifacts = filter === 'all' 
    ? artifacts 
    : artifacts.filter(a => a.type === filter);

  if (loading) {
    return (
      <div className="timeline-viewer">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading timeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="timeline-viewer">
      <div className="timeline-header">
        <h2>Timeline Viewer</h2>
        <div className="timeline-controls">
          <div className="view-toggle">
            <button 
              className={viewMode === 'visual' ? 'active' : ''}
              onClick={() => setViewMode('visual')}
            >
              Visual
            </button>
            <button 
              className={viewMode === 'flat' ? 'active' : ''}
              onClick={() => setViewMode('flat')}
            >
              Flat List
            </button>
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="network_connection">Network Connection</option>
            <option value="file_creation">File Creation</option>
            <option value="process_creation">Process Creation</option>
            <option value="registry_operation">Registry Operation</option>
            <option value="named_pipe_operation">Named Pipe Operation</option>
          </select>
          <button className="refresh-btn" onClick={loadArtifacts}>
            ↻ Refresh
          </button>
        </div>
      </div>

      {filteredArtifacts.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📭</span>
          <p>No approved artifacts in timeline</p>
          <span className="empty-hint">Artifacts appear here after approval in Ticket Review</span>
        </div>
      ) : viewMode === 'visual' ? (
        <div className="timeline-visual">
          <div className="timeline-line"></div>
          {filteredArtifacts.map((artifact, index) => (
            <div 
              key={artifact.id} 
              className={`timeline-item ${index % 2 === 0 ? 'left' : 'right'}`}
            >
              <div 
                className="timeline-dot"
                style={{ backgroundColor: getTypeColor(artifact.type) }}
              ></div>
              <div className="timeline-card">
                <div className="card-header">
                  <span className="card-icon">{getTypeIcon(artifact.type)}</span>
                  <span 
                    className="card-type"
                    style={{ color: getTypeColor(artifact.type) }}
                  >
                    {artifact.type?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="card-timestamp">{formatTimestamp(artifact.timestamp || artifact.created_at)}</div>
                <div className="card-value">{artifact.value}</div>
                {artifact.host && <div className="card-host">Host: {artifact.host}</div>}
                {artifact.description && <div className="card-description">{artifact.description}</div>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="timeline-flat">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Type</th>
                <th>Host</th>
                <th>Value / Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredArtifacts.map((artifact) => (
                <tr key={artifact.id}>
                  <td className="timestamp-cell">{formatTimestamp(artifact.timestamp || artifact.created_at)}</td>
                  <td>
                    <span 
                      className="type-badge"
                      style={{ backgroundColor: getTypeColor(artifact.type) + '20', color: getTypeColor(artifact.type) }}
                    >
                      {getTypeIcon(artifact.type)} {artifact.type?.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{artifact.host || '-'}</td>
                  <td>{artifact.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
