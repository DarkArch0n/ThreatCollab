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

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS artifacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    source TEXT,
    severity TEXT DEFAULT 'medium',
    tags TEXT,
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
    const { type, value, description, source, severity, tags } = req.body;

    if (!type || !value) {
      return res.status(400).json({ error: 'Type and value are required' });
    }

    const stmt = db.prepare(`
      INSERT INTO artifacts (type, value, description, source, severity, tags)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      type,
      value,
      description || null,
      source || null,
      severity || 'medium',
      tags ? JSON.stringify(tags) : null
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

// Auto-correlation function
function autoCorrelate(newArtifact) {
  const existingArtifacts = db.prepare('SELECT * FROM artifacts WHERE id != ?').all(newArtifact.id);

  for (const existing of existingArtifacts) {
    let correlationType = null;
    let confidence = 0;

    // Same type correlation
    if (existing.type === newArtifact.type) {
      correlationType = 'same_type';
      confidence = 0.3;
    }

    // Value similarity (basic substring matching)
    if (existing.value.includes(newArtifact.value) || newArtifact.value.includes(existing.value)) {
      correlationType = 'value_similarity';
      confidence = 0.7;
    }

    // IP in same subnet (basic /24 check)
    if (existing.type === 'ip' && newArtifact.type === 'ip') {
      const existingParts = existing.value.split('.');
      const newParts = newArtifact.value.split('.');
      if (existingParts.slice(0, 3).join('.') === newParts.slice(0, 3).join('.')) {
        correlationType = 'same_subnet';
        confidence = 0.6;
      }
    }

    // Domain/URL relationship
    if ((existing.type === 'domain' && newArtifact.type === 'url') ||
        (existing.type === 'url' && newArtifact.type === 'domain')) {
      if (newArtifact.value.includes(existing.value) || existing.value.includes(newArtifact.value)) {
        correlationType = 'domain_url_relationship';
        confidence = 0.8;
      }
    }

    // Hash correlation (same file hash types)
    if (['md5', 'sha1', 'sha256'].includes(existing.type) && 
        ['md5', 'sha1', 'sha256'].includes(newArtifact.type) &&
        existing.type !== newArtifact.type &&
        existing.source === newArtifact.source) {
      correlationType = 'same_file_hash';
      confidence = 0.9;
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
