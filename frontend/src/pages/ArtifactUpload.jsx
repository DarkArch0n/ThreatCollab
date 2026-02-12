import { useState } from 'react';
import './ArtifactUpload.css';
import { createArtifact } from '../api/artifacts';

const ARTIFACT_TYPES = [
  { value: 'network_connection', label: 'Network Connection' },
  { value: 'file_creation', label: 'File Creation' },
  { value: 'process_creation', label: 'Process Creation' },
  { value: 'registry_operation', label: 'Registry Operation' },
  { value: 'named_pipe_operation', label: 'Named Pipe Operation' },
];

// Universal required fields for all artifact types
const UNIVERSAL_FIELDS = [
  { name: 'timestamp', label: 'Timestamp (UTC)', type: 'datetime-local', required: true, placeholder: 'Select timestamp' },
  { name: 'host', label: 'Host or Source Machine', type: 'text', required: true, placeholder: 'e.g., WORKSTATION01' },
  { name: 'ip_address', label: 'IP Address', type: 'text', required: true, placeholder: 'e.g., 192.168.1.100' },
  { name: 'comment', label: 'Comment / Query Used', type: 'textarea', required: false, placeholder: 'Describe the query or context for this artifact...' },
];

// Type-specific fields
const TYPE_SPECIFIC_FIELDS = {
  network_connection: [
    { name: 'source_port', label: 'Source Port', type: 'number', placeholder: 'e.g., 49152' },
    { name: 'destination_port', label: 'Destination Port', type: 'number', placeholder: 'e.g., 443' },
    { name: 'destination_ip', label: 'Destination IP', type: 'text', placeholder: 'e.g., 10.0.0.1' },
    { name: 'domain_name', label: 'Domain Name', type: 'text', placeholder: 'e.g., malicious.example.com' },
    { name: 'dns_query_type', label: 'DNS Query Type', type: 'text', placeholder: 'e.g., A, AAAA, TXT, MX' },
    { name: 'dns_response', label: 'DNS Response', type: 'text', placeholder: 'e.g., 1.2.3.4' },
    { name: 'pid', label: 'PID', type: 'number', placeholder: 'Process ID' },
  ],
  file_creation: [
    { name: 'file_path', label: 'Full File Path', type: 'text', placeholder: 'e.g., C:\\Users\\...\\malware.exe' },
    { name: 'file_name', label: 'File Name', type: 'text', placeholder: 'e.g., malware.exe' },
    { name: 'sha256', label: 'SHA256 Hash', type: 'text', placeholder: '64-character hash' },
    { name: 'md5', label: 'MD5 Hash', type: 'text', placeholder: '32-character hash' },
    { name: 'file_size', label: 'File Size (bytes)', type: 'number', placeholder: 'e.g., 1048576' },
    { name: 'pid', label: 'Creating Process PID', type: 'number', placeholder: 'Process ID' },
  ],
  process_creation: [
    { name: 'pid', label: 'PID', type: 'number', placeholder: 'Process ID' },
    { name: 'ppid', label: 'PPID', type: 'number', placeholder: 'Parent Process ID' },
    { name: 'parent_process', label: 'Parent Process', type: 'text', placeholder: 'e.g., explorer.exe' },
    { name: 'image_path', label: 'Full Image Path', type: 'text', placeholder: 'e.g., C:\\Windows\\System32\\cmd.exe' },
    { name: 'command_line', label: 'Command Line Arguments', type: 'text', placeholder: 'Full command line' },
    { name: 'sha256', label: 'SHA256 Hash Value', type: 'text', placeholder: '64-character hash' },
  ],
  registry_operation: [
    { name: 'registry_key', label: 'Registry Key', type: 'text', placeholder: 'e.g., HKLM\\SOFTWARE\\...' },
    { name: 'registry_value', label: 'Registry Value Name', type: 'text', placeholder: 'e.g., Run' },
    { name: 'registry_data', label: 'Registry Data', type: 'text', placeholder: 'Value data' },
    { name: 'operation', label: 'Operation Type', type: 'select', options: ['Create', 'Modify', 'Delete', 'Read'] },
    { name: 'pid', label: 'PID', type: 'number', placeholder: 'Process ID' },
  ],
  named_pipe_operation: [
    { name: 'pipe_name', label: 'Pipe Name', type: 'text', placeholder: 'e.g., \\\\pipe\\evil' },
    { name: 'operation', label: 'Operation Type', type: 'select', options: ['Create', 'Connect', 'Read', 'Write'] },
    { name: 'pid', label: 'PID', type: 'number', placeholder: 'Process ID' },
    { name: 'process_name', label: 'Process Name', type: 'text', placeholder: 'e.g., malware.exe' },
  ],
};

export default function ArtifactUpload({ onArtifactCreated }) {
  const [artifactType, setArtifactType] = useState('network_connection');
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (e) => {
    setArtifactType(e.target.value);
    setFormData({});
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      // Convert timestamp to UTC ISO string
      let timestamp = formData.timestamp;
      if (timestamp) {
        const date = new Date(timestamp);
        timestamp = date.toISOString();
      }

      const artifactData = {
        type: artifactType,
        value: formData.host || formData.ip_address || 'Unknown',
        ...formData,
        timestamp,
        metadata: JSON.stringify({
          ...formData,
          artifact_type: artifactType,
        }),
      };

      const newArtifact = await createArtifact(artifactData);
      setMessage({ type: 'success', text: 'Artifact submitted successfully!' });
      setFormData({});
      onArtifactCreated?.(newArtifact);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to submit artifact' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field) => {
    const value = formData[field.name] || '';

    if (field.type === 'textarea') {
      return (
        <div className="form-group" key={field.name}>
          <label htmlFor={field.name}>
            {field.label} {field.required && <span className="required">*</span>}
          </label>
          <textarea
            id={field.name}
            name={field.name}
            value={value}
            onChange={handleChange}
            placeholder={field.placeholder}
            required={field.required}
            rows={3}
          />
        </div>
      );
    }

    if (field.type === 'select') {
      return (
        <div className="form-group" key={field.name}>
          <label htmlFor={field.name}>{field.label}</label>
          <select id={field.name} name={field.name} value={value} onChange={handleChange}>
            <option value="">Select...</option>
            {field.options.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      );
    }

    return (
      <div className="form-group" key={field.name}>
        <label htmlFor={field.name}>
          {field.label} {field.required && <span className="required">*</span>}
        </label>
        <input
          type={field.type}
          id={field.name}
          name={field.name}
          value={value}
          onChange={handleChange}
          placeholder={field.placeholder}
          required={field.required}
        />
      </div>
    );
  };

  const typeSpecificFields = TYPE_SPECIFIC_FIELDS[artifactType] || [];

  return (
    <div className="artifact-upload">
      <h2>Artifact Upload</h2>

      {message && (
        <div className={`message ${message.type}`}>
          {message.type === 'success' ? '✓' : '⚠'} {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Artifact Type</h3>
          <div className="form-group">
            <label htmlFor="artifactType">Select Artifact Type <span className="required">*</span></label>
            <select
              id="artifactType"
              value={artifactType}
              onChange={handleTypeChange}
            >
              {ARTIFACT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-section">
          <h3>Universal Required Fields</h3>
          <p className="section-note">All timestamps are converted to UTC</p>
          <div className="fields-grid">
            {UNIVERSAL_FIELDS.map(renderField)}
          </div>
        </div>

        <div className="form-section">
          <h3>{ARTIFACT_TYPES.find(t => t.value === artifactType)?.label} Fields</h3>
          <div className="fields-grid">
            {typeSpecificFields.map(renderField)}
          </div>
        </div>

        <button type="submit" className="submit-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Artifact'}
        </button>
      </form>
    </div>
  );
}
