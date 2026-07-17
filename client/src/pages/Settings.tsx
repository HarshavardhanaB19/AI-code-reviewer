import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Key, Settings as SettingsIcon, User, Check } from 'lucide-react';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);
  const [githubToken, setGithubToken] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, []);

  const handleSave = async () => {
    if (!currentUser) return;
    setIsSaving(true);
    
    try {
      if (githubToken) {
        await axios.post('http://localhost:5000/api/github/token', {
          userId: currentUser._id,
          githubToken
        });
      }
      // Simulate saving other settings
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
      setGithubToken(''); // Clear it out for security after saving
    } catch (error) {
      console.error("Failed to save settings", error);
      alert("Failed to save settings. Make sure backend is running.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="dashboard-container" style={{ padding: '24px', overflowY: 'auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', marginBottom: '32px' }}>
        <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '16px' }}>
          <ArrowLeft size={20} /> Back to Dashboard
        </button>
      </header>

      <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <h1 className="glow-text" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>System Configuration</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '40px' }}>Manage your API keys, AI behavior preferences, and account settings.</p>

        {/* API Configurations */}
        <div className="glass-panel" style={{ padding: '32px', borderRadius: '16px', marginBottom: '32px' }}>
          <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '24px' }}>
            <Key size={24} color="var(--accent-neon)" /> API Configurations
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>GitHub Personal Access Token</label>
              <input 
                type="password" 
                placeholder="ghp_************************************" 
                className="neon-input" 
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
              />
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>Required to fetch Pull Requests from private repositories.</p>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Google Gemini API Key</label>
              <input type="password" placeholder="AIzaSy**********************************" className="neon-input" />
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>Powers the automated code analysis engine.</p>
            </div>
          </div>
        </div>

        {/* AI Preferences */}
        <div className="glass-panel" style={{ padding: '32px', borderRadius: '16px', marginBottom: '32px' }}>
          <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '24px' }}>
            <SettingsIcon size={24} color="var(--secondary-neon)" /> AI Review Preferences
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Strict Security Mode</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>Fail PRs immediately if any OWASP Top 10 vulnerabilities are found.</div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            
            <div style={{ height: '1px', background: 'var(--border)' }}></div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Performance Auditing</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>Suggest Big O notation improvements for loops and arrays.</div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            
            <div style={{ height: '1px', background: 'var(--border)' }}></div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Ignore Formatting</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>Do not comment on whitespace or indentation issues.</div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" />
                <span className="slider"></span>
              </label>
            </div>

          </div>
        </div>

        {/* Account Management */}
        <div className="glass-panel" style={{ padding: '32px', borderRadius: '16px' }}>
          <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '24px' }}>
            <User size={24} color="var(--success)" /> Account Management
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Change Username</label>
              <input type="text" placeholder="Admin" className="neon-input" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Change Password</label>
              <input type="password" placeholder="New password" className="neon-input" />
            </div>
            <button 
              className="neon-btn" 
              style={{ 
                width: 'auto', alignSelf: 'flex-start', marginTop: '8px',
                background: isSaved ? 'var(--success)' : 'var(--accent-neon)',
                borderColor: isSaved ? 'var(--success)' : 'var(--accent-neon)',
                boxShadow: isSaved ? '0 0 15px rgba(16, 185, 129, 0.4)' : 'var(--accent-glow)'
              }}
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaved ? <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={18} /> Saved Successfully!</span> : (isSaving ? 'Saving...' : 'Save Changes')}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
