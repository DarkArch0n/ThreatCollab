import { useState, useEffect } from 'react';
import { getArtifacts, updateArtifact, deleteArtifact } from '../api/artifacts';
import './TicketReview.css';

const STATUS_OPTIONS = ['pending', 'approved', 'rejected', 'needs_info'];

export default function TicketReview() {
  const [artifacts, setArtifacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArtifact, setSelectedArtifact] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadArtifacts();
  }, []);

  const loadArtifacts = async () => {
    try {
      setLoading(true);
      const data = await getArtifacts();
      setArtifacts(data);
    } catch (err) {
      console.error('Failed to load artifacts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (artifact, newStatus) => {
    try {
      await updateArtifact(artifact.id, { severity: newStatus });
      setArtifacts(prev => prev.map(a => 
        a.id === artifact.id ? { ...a, severity: newStatus } : a
      ));
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this artifact?')) return;
    try {
      await deleteArtifact(id);
      setArtifacts(prev => prev.filter(a => a.id !== id));
      if (selectedArtifact?.id === id) setSelectedArtifact(null);
    } catch (err) {
      console.error('Failed to delete artifact:', err);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ca8a04',
      approved: '#16a34a',
      rejected: '#dc2626',
      needs_info: '#2563eb',
    };
    return colors[status] || '#6c7086';
  };

  const filteredArtifacts = statusFilter === 'all'
    ? artifacts
    : artifacts.filter(a => a.severity === statusFilter);

  const parseMetadata = (metadata) => {
    try {
      return JSON.parse(metadata || '{}');
    } catch {
      return {};
    }
  };

  if (loading) {
    return (
      <div className="ticket-review">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ticket-review">
      <div className="review-header">
        <h2>Ticket / Event Review</h2>
        <div className="review-controls">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="needs_info">Needs Info</option>
          </select>
          <button className="refresh-btn" onClick={loadArtifacts}>↻ Refresh</button>
        </div>
      </div>

      <div className="review-layout">
        <div className="tickets-list">
          {filteredArtifacts.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📋</span>
              <p>No tickets to review</p>
            </div>
          ) : (
            filteredArtifacts.map((artifact) => (
              <div
                key={artifact.id}
                className={`ticket-card ${selectedArtifact?.id === artifact.id ? 'selected' : ''}`}
                onClick={() => setSelectedArtifact(artifact)}
              >
                <div className="ticket-header">
                  <span className="ticket-type">{artifact.type?.replace('_', ' ')}</span>
                  <span 
                    className="ticket-status"
                    style={{ backgroundColor: getStatusColor(artifact.severity) }}
                  >
                    {artifact.severity || 'pending'}
                  </span>
                </div>
                <div className="ticket-value">{artifact.value}</div>
                <div className="ticket-meta">
                  {artifact.host && <span>Host: {artifact.host}</span>}
                  <span>{new Date(artifact.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="ticket-detail">
          {selectedArtifact ? (
            <>
              <div className="detail-header">
                <h3>Artifact Details</h3>
                <div className="detail-actions">
                  <select
                    value={selectedArtifact.severity || 'pending'}
                    onChange={(e) => handleStatusChange(selectedArtifact, e.target.value)}
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(selectedArtifact.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>

              <div className="detail-section">
                <label>Type</label>
                <div className="detail-value">{selectedArtifact.type?.replace('_', ' ')}</div>
              </div>

              <div className="detail-section">
                <label>Value</label>
                <div className="detail-value code">{selectedArtifact.value}</div>
              </div>

              <div className="detail-section">
                <label>Host</label>
                <div className="detail-value">{selectedArtifact.host || '-'}</div>
              </div>

              <div className="detail-section">
                <label>IP Address</label>
                <div className="detail-value">{selectedArtifact.ip_address || '-'}</div>
              </div>

              <div className="detail-section">
                <label>Timestamp</label>
                <div className="detail-value">{selectedArtifact.timestamp || selectedArtifact.created_at}</div>
              </div>

              <div className="detail-section">
                <label>Source</label>
                <div className="detail-value">{selectedArtifact.source || '-'}</div>
              </div>

              <div className="detail-section">
                <label>Description / Comment</label>
                <div className="detail-value">{selectedArtifact.description || selectedArtifact.comment || '-'}</div>
              </div>

              {selectedArtifact.metadata && (
                <div className="detail-section">
                  <label>Additional Data</label>
                  <pre className="metadata-block">
                    {JSON.stringify(parseMetadata(selectedArtifact.metadata), null, 2)}
                  </pre>
                </div>
              )}

              <div className="review-actions">
                <button 
                  className="action-btn approve"
                  onClick={() => handleStatusChange(selectedArtifact, 'approved')}
                >
                  ✓ Approve
                </button>
                <button 
                  className="action-btn reject"
                  onClick={() => handleStatusChange(selectedArtifact, 'rejected')}
                >
                  ✗ Reject
                </button>
                <button 
                  className="action-btn info"
                  onClick={() => handleStatusChange(selectedArtifact, 'needs_info')}
                >
                  ? Request Info
                </button>
              </div>
            </>
          ) : (
            <div className="no-selection">
              <span>📄</span>
              <p>Select a ticket to review</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
