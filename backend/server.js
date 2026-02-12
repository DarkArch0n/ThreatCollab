const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new Database(path.join(__dirname, 'threatcollab.db'));

// Create tables with forensic artifact fields
db.exec(`
  CREATE TABLE IF NOT EXISTS artifacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    source TEXT,
    severity TEXT DEFAULT 'pending',
    tags TEXT,
    
    -- Universal fields
    timestamp TEXT,
    host TEXT,
    ip_address TEXT,
    comment TEXT,
    
    -- Network connection fields
    source_port INTEGER,
    destination_port INTEGER,
    destination_ip TEXT,
    domain_name TEXT,
    dns_query_type TEXT,
    dns_response TEXT,
    
    -- Process fields
    pid INTEGER,
    ppid INTEGER,
    parent_process TEXT,
    image_path TEXT,
    command_line TEXT,
    
    -- File fields
    file_path TEXT,
    file_name TEXT,
    file_size INTEGER,
    sha256 TEXT,
    md5 TEXT,
    
    -- Registry fields
    registry_key TEXT,
    registry_value TEXT,
    registry_data TEXT,
    operation TEXT,
    
    -- Named pipe fields
    pipe_name TEXT,
    process_name TEXT,
    
    -- Metadata JSON for additional fields
    metadata TEXT,
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS correlations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    artifact_id_1 INTEGER NOT NULL,
    artifact_id_2 INTEGER NOT NULL,
    correlation_type TEXT,
    confidence REAL DEFAULT 0.5,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (artifact_id_1) REFERENCES artifacts(id),
    FOREIGN KEY (artifact_id_2) REFERENCES artifacts(id)
  );

  CREATE INDEX IF NOT EXISTS idx_artifacts_type ON artifacts(type);
  CREATE INDEX IF NOT EXISTS idx_artifacts_value ON artifacts(value);
  CREATE INDEX IF NOT EXISTS idx_artifacts_host ON artifacts(host);
  CREATE INDEX IF NOT EXISTS idx_artifacts_timestamp ON artifacts(timestamp);
`);

// API Routes

// Get all artifacts
app.get('/api/artifacts', (req, res) => {
  try {
    const artifacts = db.prepare('SELECT * FROM artifacts ORDER BY created_at DESC').all();
    res.json(artifacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single artifact with correlations
app.get('/api/artifacts/:id', (req, res) => {
  try {
    const artifact = db.prepare('SELECT * FROM artifacts WHERE id = ?').get(req.params.id);
    if (!artifact) {
      return res.status(404).json({ error: 'Artifact not found' });
    }

    // Get correlated artifacts
    const correlations = db.prepare(`
      SELECT a.*, c.correlation_type, c.confidence
      FROM correlations c
      JOIN artifacts a ON (
        (c.artifact_id_1 = ? AND c.artifact_id_2 = a.id) OR
        (c.artifact_id_2 = ? AND c.artifact_id_1 = a.id)
      )
    `).all(req.params.id, req.params.id);

    res.json({ ...artifact, correlations });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new artifact
app.post('/api/artifacts', (req, res) => {
  try {
    const {
      type, value, description, source, severity, tags,
      // Universal fields
      timestamp, host, ip_address, comment,
      // Network fields
      source_port, destination_port, destination_ip, domain_name, dns_query_type, dns_response,
      // Process fields
      pid, ppid, parent_process, image_path, command_line,
      // File fields
      file_path, file_name, file_size, sha256, md5,
      // Registry fields
      registry_key, registry_value, registry_data, operation,
      // Named pipe fields
      pipe_name, process_name,
      // Additional metadata
      metadata
    } = req.body;

    if (!type || !value) {
      return res.status(400).json({ error: 'Type and value are required' });
    }

    const stmt = db.prepare(`
      INSERT INTO artifacts (
        type, value, description, source, severity, tags,
        timestamp, host, ip_address, comment,
        source_port, destination_port, destination_ip, domain_name, dns_query_type, dns_response,
        pid, ppid, parent_process, image_path, command_line,
        file_path, file_name, file_size, sha256, md5,
        registry_key, registry_value, registry_data, operation,
        pipe_name, process_name, metadata
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?
      )
    `);

    const result = stmt.run(
      type,
      value,
      description || null,
      source || null,
      severity || 'pending',
      tags ? JSON.stringify(tags) : null,
      timestamp || null,
      host || null,
      ip_address || null,
      comment || null,
      source_port || null,
      destination_port || null,
      destination_ip || null,
      domain_name || null,
      dns_query_type || null,
      dns_response || null,
      pid || null,
      ppid || null,
      parent_process || null,
      image_path || null,
      command_line || null,
      file_path || null,
      file_name || null,
      file_size || null,
      sha256 || null,
      md5 || null,
      registry_key || null,
      registry_value || null,
      registry_data || null,
      operation || null,
      pipe_name || null,
      process_name || null,
      metadata || null
    );

    // Auto-correlate with existing artifacts
    const newArtifact = db.prepare('SELECT * FROM artifacts WHERE id = ?').get(result.lastInsertRowid);
    autoCorrelate(newArtifact);

    res.status(201).json(newArtifact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update artifact
app.put('/api/artifacts/:id', (req, res) => {
  try {
    const { type, value, description, source, severity, tags } = req.body;

    const stmt = db.prepare(`
      UPDATE artifacts 
      SET type = COALESCE(?, type),
          value = COALESCE(?, value),
          description = COALESCE(?, description),
          source = COALESCE(?, source),
          severity = COALESCE(?, severity),
          tags = COALESCE(?, tags),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(type, value, description, source, severity, tags ? JSON.stringify(tags) : null, req.params.id);

    const artifact = db.prepare('SELECT * FROM artifacts WHERE id = ?').get(req.params.id);
    res.json(artifact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete artifact
app.delete('/api/artifacts/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM correlations WHERE artifact_id_1 = ? OR artifact_id_2 = ?')
      .run(req.params.id, req.params.id);
    db.prepare('DELETE FROM artifacts WHERE id = ?').run(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get correlations for visualization
app.get('/api/correlations', (req, res) => {
  try {
    const correlations = db.prepare(`
      SELECT c.*, 
             a1.type as type_1, a1.value as value_1,
             a2.type as type_2, a2.value as value_2
      FROM correlations c
      JOIN artifacts a1 ON c.artifact_id_1 = a1.id
      JOIN artifacts a2 ON c.artifact_id_2 = a2.id
    `).all();
    res.json(correlations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Auto-correlation function for forensic artifacts
function autoCorrelate(newArtifact) {
  const existingArtifacts = db.prepare('SELECT * FROM artifacts WHERE id != ?').all(newArtifact.id);

  for (const existing of existingArtifacts) {
    let correlationType = null;
    let confidence = 0;

    // Same host correlation
    if (existing.host && newArtifact.host && existing.host === newArtifact.host) {
      correlationType = 'same_host';
      confidence = 0.7;
    }

    // Same process (PID on same host)
    if (existing.pid && newArtifact.pid && existing.pid === newArtifact.pid && 
        existing.host === newArtifact.host) {
      correlationType = 'same_process';
      confidence = 0.9;
    }

    // Parent-child process relationship
    if (existing.pid && newArtifact.ppid && existing.pid === newArtifact.ppid &&
        existing.host === newArtifact.host) {
      correlationType = 'parent_process';
      confidence = 0.95;
    }

    // Same SHA256 hash
    if (existing.sha256 && newArtifact.sha256 && existing.sha256 === newArtifact.sha256) {
      correlationType = 'same_file_hash';
      confidence = 1.0;
    }

    // Network connection to/from same IP
    if (existing.destination_ip && newArtifact.ip_address === existing.destination_ip) {
      correlationType = 'network_connection';
      confidence = 0.8;
    }

    // Same domain
    if (existing.domain_name && newArtifact.domain_name && 
        existing.domain_name === newArtifact.domain_name) {
      correlationType = 'same_domain';
      confidence = 0.8;
    }

    // Same registry key
    if (existing.registry_key && newArtifact.registry_key &&
        existing.registry_key === newArtifact.registry_key) {
      correlationType = 'same_registry_key';
      confidence = 0.85;
    }

    // Same named pipe
    if (existing.pipe_name && newArtifact.pipe_name &&
        existing.pipe_name === newArtifact.pipe_name) {
      correlationType = 'same_pipe';
      confidence = 0.9;
    }

    // Same command line pattern
    if (existing.command_line && newArtifact.command_line) {
      const existCmd = existing.command_line.toLowerCase();
      const newCmd = newArtifact.command_line.toLowerCase();
      if (existCmd.includes(newCmd) || newCmd.includes(existCmd)) {
        correlationType = 'similar_command';
        confidence = 0.6;
      }
    }

    // Same type general correlation
    if (!correlationType && existing.type === newArtifact.type) {
      correlationType = 'same_type';
      confidence = 0.3;
    }

    if (correlationType && confidence > 0.25) {
      db.prepare(`
        INSERT INTO correlations (artifact_id_1, artifact_id_2, correlation_type, confidence)
        VALUES (?, ?, ?, ?)
      `).run(existing.id, newArtifact.id, correlationType, confidence);
    }
  }
}

// Start server
app.listen(PORT, () => {
  console.log(`ThreatCollab API running on http://localhost:${PORT}`);
});
