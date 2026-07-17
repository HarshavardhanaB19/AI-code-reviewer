import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Activity, Target, Flame, GitMerge, FileCode } from 'lucide-react';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <div className="dashboard-container" style={{ padding: '24px', overflowY: 'auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', marginBottom: '32px' }}>
        <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '16px' }}>
          <ArrowLeft size={20} /> Back to Dashboard
        </button>
      </header>

      <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <h1 className="glow-text" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{currentUser?.username || 'User'} Profile</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Track your coding productivity and AI code review analytics.</p>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
              <Flame size={20} color="var(--warning)" /> Current Streak
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>0 <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Days</span></div>
          </div>
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
              <Target size={20} color="var(--success)" /> Lines Optimized
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>0</div>
          </div>
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
              <GitMerge size={20} color="var(--accent-neon)" /> PRs Reviewed
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>0</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          {/* Heatmap Area */}
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '16px' }}>
            <h3 style={{ marginTop: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={20} color="var(--secondary-neon)" /> Contribution Heatmap
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(20, 1fr)', gap: '4px', marginTop: '20px' }}>
              {Array.from({ length: 140 }).map((_, i) => (
                <div key={i} style={{ 
                  aspectRatio: '1', 
                  borderRadius: '3px', 
                  background: 'rgba(255,255,255,0.05)'
                }}></div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '16px' }}>
            <h3 style={{ marginTop: 0, color: 'var(--text-primary)' }}>Recent Reviews</h3>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)', marginTop: '20px' }}>
              <FileCode size={40} color="var(--text-secondary)" style={{ marginBottom: '16px', opacity: 0.5 }} />
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>No Reviews Yet</div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Connect your GitHub repository to get started.</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
