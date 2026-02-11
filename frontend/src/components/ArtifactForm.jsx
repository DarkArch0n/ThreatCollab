import { useState } from 'react';
import './ArtifactForm.css';

const ARTIFACT_TYPES = [
  { value: 'ip', label: 'IP Address' },
  { value: 'domain', label: 'Domain' },
  { value: 'url', label: 'URL' },
  { value: 'md5', label: 'MD5 Hash' },
  { value: 'sha1', label: 'SHA1 Hash' },
  { value: 'sha256', label: 'SHA256 Hash' },
  { value: 'email', label: 'Email Address' },
  { value: 'filename', label: 'Filename' },
  { value: 'filepath', label: 'File Path' },
  { value: 'registry', label: 'Registry Key' },
  { value: 'process', label: 'Process Name' },
  { value: 'cve', label: 'CVE' },
  { value: 'user', label: 'Username' },
  { value: 'other', label: 'Other' },
];

const SEVERITY_LEVELS = [
  { value: 'critical', label: 'Critical', color: '#dc2626' },
  { value: 'high', label: 'High', color: '#ea580c' },
  { value: 'medium', label: 'Medium', color: '#ca8a04' },
  { value: 'low', label: 'Low', color: '#16a34a' },
  { value: 'info', label: 'Informational', color: '#2563eb' },
];

export default function ArtifactForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    type: 'ip',
    value: '',
    description: '',
    source: '',
    severity: 'medium',
    tags: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const artifactData = {
        ...formData,
        tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()) : [],
      };
      await onSubmit(artifactData);
      setFormData({
        type: 'ip',
        value: '',
        description: '',
        source: '',
        severity: 'medium',
        tags: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="artifact-form" onSubmit={handleSubmit}>
      <h2>Submit Artifact</h2>

      {error && <div className="form-error">{error}</div>}

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="type">Artifact Type *</label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            required
          >
            {ARTIFACT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="severity">Severity</label>
          <select
            id="severity"
            name="severity"
            value={formData.severity}
            onChange={handleChange}
          >
            {SEVERITY_LEVELS.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="value">Value *</label>
        <input
          type="text"
          id="value"
          name="value"
          value={formData.value}
          onChange={handleChange}
          placeholder="Enter the artifact value (e.g., 192.168.1.1, evil.com)"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="source">Source</label>
        <input
          type="text"
          id="source"
          name="source"
          value={formData.source}
          onChange={handleChange}
          placeholder="Where did you find this? (e.g., Firewall logs, Memory dump)"
        />
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Additional context about this artifact..."
          rows={3}
        />
      </div>

      <div className="form-group">
        <label htmlFor="tags">Tags</label>
        <input
          type="text"
          id="tags"
          name="tags"
          value={formData.tags}
          onChange={handleChange}
          placeholder="Comma-separated tags (e.g., malware, c2, exfil)"
        />
      </div>

      <button type="submit" className="submit-btn" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Add Artifact'}
      </button>
    </form>
  );
}
