import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import ArtifactUpload from './pages/ArtifactUpload';
import TimelineViewer from './pages/TimelineViewer';
import TicketReview from './pages/TicketReview';
import Settings from './pages/Settings';
import './App.css';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleArtifactCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <BrowserRouter>
      <div className={`app ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <aside className="sidebar">
          <div className="sidebar-header">
            <h1 className="sidebar-title">
              {sidebarCollapsed ? 'TC' : 'ThreatCollab'}
            </h1>
            <button 
              className="sidebar-toggle"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? '→' : '←'}
            </button>
          </div>
          
          <nav className="sidebar-nav">
            <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
              <span className="nav-icon">📤</span>
              <span className="nav-label">Artifact Upload</span>
            </NavLink>
            <NavLink to="/timeline" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">📊</span>
              <span className="nav-label">Timeline Viewer</span>
            </NavLink>
            <NavLink to="/review" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">📋</span>
              <span className="nav-label">Ticket Review</span>
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">⚙️</span>
              <span className="nav-label">Settings</span>
            </NavLink>
          </nav>

          <div className="sidebar-footer">
            <span className="nav-icon">🎯</span>
            <span className="nav-label">v0.1.0</span>
          </div>
        </aside>

        <div className="main-content">
          <main className="app-main">
            <Routes>
              <Route path="/" element={<ArtifactUpload onArtifactCreated={handleArtifactCreated} />} />
              <Route path="/timeline" element={<TimelineViewer key={refreshKey} />} />
              <Route path="/review" element={<TicketReview key={refreshKey} />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>

          <footer className="app-footer">
            <p>ThreatCollab - Collaborate. Hunt. Respond.</p>
          </footer>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
