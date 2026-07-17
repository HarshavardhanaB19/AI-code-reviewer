import React, { useState, useEffect } from 'react';
import { DiffEditor, useMonaco } from '@monaco-editor/react';
import { User, Settings, LogOut, ChevronDown, Shield, Zap, Eye, AlertTriangle, Sparkles, Loader, Activity, Clipboard, Trash2, Copy, GitBranch, GitPullRequest, GitMerge, ChevronRight, UploadCloud, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard: React.FC = () => {
  const [originalCode, setOriginalCode] = useState(`function calculateTotal(items) {
  let total = 0;
  for(let i = 0; i < items.length; i++) {
    total += items[i].price * items[i].qty;
  }
  return total;
}`);

  const [aiOptimizedCode, setAiOptimizedCode] = useState(`function calculateTotal(items) {
  // AI Optimization: Used array reduce for cleaner, functional approach
  return items.reduce((total, item) => total + (item.price * item.qty), 0);
}`);

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [mounted, setMounted] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // GitHub State
  const [repos, setRepos] = useState<any[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<any>(null);
  const [prs, setPrs] = useState<any[]>([]);
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [loadingPrs, setLoadingPrs] = useState(false);
  
  // Commit State
  const [showCommitModal, setShowCommitModal] = useState(false);
  const [commitBranch, setCommitBranch] = useState('main');
  const [commitPath, setCommitPath] = useState('');
  const [commitMessage, setCommitMessage] = useState('🤖 AI Auto-Fix applied by Antigravity');
  const [isCommitting, setIsCommitting] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    // Auth Check
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      navigate('/login');
      return;
    }
    
    try {
      const user = JSON.parse(userStr);
      setCurrentUser(user);
      
      // Fetch GitHub repos
      setLoadingGithub(true);
      axios.get(`http://localhost:5000/api/github/repos/${user._id}`)
        .then(res => {
          setRepos(res.data);
          setLoadingGithub(false);
        })
        .catch(err => {
          console.error("Failed to fetch repos", err);
          setLoadingGithub(false);
        });

    } catch (e) {
      navigate('/login');
    }

    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, [navigate]);

  const fetchPRs = async (repo: any) => {
    if (selectedRepo?.id === repo.id) {
      setSelectedRepo(null); // toggle off
      return;
    }
    setSelectedRepo(repo);
    setLoadingPrs(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/github/prs/${currentUser._id}/${repo.owner}/${repo.name}`);
      setPrs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPrs(false);
    }
  };

  const fetchDiff = async (pr: any) => {
    try {
      setOriginalCode('Loading Diff from GitHub...');
      const res = await axios.get(`http://localhost:5000/api/github/pr/${currentUser._id}/${selectedRepo.owner}/${selectedRepo.name}/${pr.number}/diff`);
      setOriginalCode(res.data.diff);
    } catch (err) {
      console.error(err);
      setOriginalCode('// Failed to load Diff. Please check your token scopes.');
    }
  };

  const handleRunAnalysis = async () => {
    if (!originalCode.trim()) return;
    setIsAnalyzing(true);
    
    try {
      const response = await axios.post('http://localhost:5000/api/review', { code: originalCode });
      setAiOptimizedCode(response.data.optimizedCode);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Failed to connect to AI Reviewer backend.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleEditorDidMount = (editor: any) => {
    editor.getOriginalEditor().onDidChangeModelContent(() => {
      setOriginalCode(editor.getOriginalEditor().getValue());
    });
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setOriginalCode(text);
    } catch (err) {
      console.error('Failed to read clipboard contents: ', err);
    }
  };

  const handleClear = () => {
    setOriginalCode('');
  };

  const handleCopyOutput = async () => {
    try {
      await navigator.clipboard.writeText(aiOptimizedCode);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handleCommitToGithub = async () => {
    if (!selectedRepo || !commitBranch || !commitPath) {
      alert("Please specify the repository, branch, and file path.");
      return;
    }
    
    setIsCommitting(true);
    try {
      const response = await axios.post('http://localhost:5000/api/github/commit', {
        userId: currentUser._id,
        owner: selectedRepo.owner,
        repo: selectedRepo.name,
        branch: commitBranch,
        path: commitPath,
        message: commitMessage,
        content: aiOptimizedCode
      });
      
      alert(`Successfully pushed code to GitHub! Commit: ${response.data.commitUrl}`);
      setShowCommitModal(false);
    } catch (error: any) {
      console.error("Commit failed", error);
      alert("Failed to commit: " + (error.response?.data?.message || error.message));
    } finally {
      setIsCommitting(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="header glass-panel" style={{ borderBottom: 'none', borderRadius: '0 0 16px 16px', margin: '0 16px', position: 'relative' }}>
        <div className="logo glow-text">Antigravity Reviewer</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          
          {/* Run Analysis Button */}
          <button 
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className="ai-analyze-btn"
            style={{ 
              padding: '8px 20px', fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px',
              borderRadius: '24px', cursor: isAnalyzing ? 'wait' : 'pointer',
              opacity: isAnalyzing ? 0.8 : 1
            }}
          >
            {isAnalyzing ? <Loader size={18} className="spin" /> : <Sparkles size={18} />}
            {isAnalyzing ? 'Analyzing PR...' : 'Analyze Code'}
          </button>
          
          {/* Interactive Live Mode Toggle */}
          <button 
            onClick={() => setIsLiveMode(!isLiveMode)}
            className="hover-glow"
            style={{ 
              display: 'flex', alignItems: 'center', gap: '8px',
              background: isLiveMode ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.05)', 
              padding: '8px 16px', borderRadius: '24px', cursor: 'pointer',
              border: `1px solid ${isLiveMode ? 'rgba(16, 185, 129, 0.3)' : 'var(--border)'}`,
              color: isLiveMode ? 'var(--success)' : 'var(--text-secondary)',
              transition: 'all 0.3s ease',
              fontWeight: 600, fontSize: '13px', letterSpacing: '0.5px'
            }}
          >
            {isLiveMode ? <span className="pulse-dot"></span> : <Activity size={14} />}
            {isLiveMode ? 'LIVE SYNC' : 'PAUSED'}
          </button>

          {/* Interactive User Profile */}
          <div style={{ position: 'relative', zIndex: 9999 }}>
            <button 
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                padding: '6px 12px', borderRadius: '20px', background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border)', transition: 'all 0.2s', color: 'white',
                outline: 'none'
              }}
            >
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-neon)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={18} color="#fff" />
              </div>
              <span style={{ fontSize: '14px', fontWeight: 600 }}>{currentUser?.username || 'User'}</span>
              <ChevronDown size={16} color="var(--text-secondary)" />
            </button>

            {/* Dropdown Menu */}
            {showProfileMenu && (
              <div className="glass-panel animate-fade-in" style={{ 
                position: 'absolute', top: '120%', right: '0', width: '220px', 
                borderRadius: '12px', padding: '8px', zIndex: 10000,
                boxShadow: '0 20px 50px rgba(0,0,0,0.9)',
                background: 'rgba(20, 20, 25, 0.98)', border: '1px solid var(--border)'
              }}>
                <div onClick={() => navigate('/profile')} style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', borderRadius: '6px', transition: 'background 0.2s' }} className="menu-item hover-bg">
                  <User size={16} color="var(--accent-neon)" /> <span style={{ fontSize: '14px', color: 'white' }}>My Profile</span>
                </div>
                <div onClick={() => navigate('/settings')} style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', borderRadius: '6px', transition: 'background 0.2s' }} className="menu-item hover-bg">
                  <Settings size={16} color="var(--text-secondary)" /> <span style={{ fontSize: '14px', color: 'white' }}>Settings</span>
                </div>
                <div style={{ height: '1px', background: 'var(--border)', margin: '8px 0' }}></div>
                <div 
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    navigate('/login');
                  }}
                  style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', borderRadius: '6px', transition: 'background 0.2s', color: 'var(--critical)' }} 
                  className="menu-item hover-bg"
                >
                  <LogOut size={16} /> <span style={{ fontSize: '14px', fontWeight: 'bold' }}>Sign Out</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="main-content" style={{ padding: '16px', gap: '16px' }}>
        <aside className="sidebar glass-panel" style={{ borderRadius: '16px', background: 'linear-gradient(145deg, rgba(20,20,25,0.8) 0%, rgba(10,10,15,0.9) 100%)', boxShadow: 'inset 0 0 20px rgba(168, 85, 247, 0.05)', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginTop: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
            <GitBranch size={20} color="var(--accent-neon)" /> GitHub Repositories
          </h3>
          
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: '8px' }}>
            {loadingGithub ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)' }}>
                <Loader size={20} className="spin" style={{ margin: '0 auto 10px auto' }} />
                Loading Repos...
              </div>
            ) : repos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)' }}>
                No repositories found. Please add a valid GitHub PAT in Settings.
                <button onClick={() => navigate('/settings')} className="neon-btn" style={{ marginTop: '16px', padding: '8px' }}>Go to Settings</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {repos.map(repo => (
                  <div key={repo.id}>
                    <div 
                      onClick={() => fetchPRs(repo)}
                      style={{ 
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                        padding: '12px', background: selectedRepo?.id === repo.id ? 'rgba(168, 85, 247, 0.1)' : 'rgba(255,255,255,0.02)', 
                        border: `1px solid ${selectedRepo?.id === repo.id ? 'var(--accent-neon)' : 'transparent'}`,
                        borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' 
                      }}
                      className="hover-bg"
                    >
                      <div style={{ fontWeight: 600, fontSize: '13px', color: selectedRepo?.id === repo.id ? 'white' : 'var(--text-secondary)' }}>{repo.name}</div>
                      <ChevronRight size={14} color="var(--text-secondary)" style={{ transform: selectedRepo?.id === repo.id ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                    </div>

                    {/* PRs List */}
                    {selectedRepo?.id === repo.id && (
                      <div style={{ padding: '8px 0 8px 16px', borderLeft: '1px dashed var(--border)', marginLeft: '12px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {loadingPrs ? (
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Loading PRs...</div>
                        ) : prs.length === 0 ? (
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>No open PRs.</div>
                        ) : (
                          prs.map(pr => (
                            <div 
                              key={pr.number} 
                              onClick={() => fetchDiff(pr)}
                              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', background: 'rgba(0,0,0,0.3)', borderRadius: '6px', cursor: 'pointer', border: '1px solid var(--border)' }}
                              className="hover-bg"
                            >
                              <GitPullRequest size={14} color="var(--success)" />
                              <div style={{ overflow: 'hidden' }}>
                                <div style={{ fontSize: '12px', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pr.title}</div>
                                <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>#{pr.number} by {pr.user}</div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        <section className="editor-area glass-panel" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', background: 'linear-gradient(90deg, rgba(20,20,25,0.9) 0%, rgba(30,20,40,0.8) 100%)', alignItems: 'center', backdropFilter: 'blur(10px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.4)', padding: '6px 16px', borderRadius: '20px', border: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.5px', fontSize: '13px' }}>Original PR Code</span>
              </div>
              
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handlePaste} className="hover-glow" title="Paste from clipboard" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', transition: 'all 0.2s' }}>
                  <Clipboard size={14} color="var(--accent-neon)" /> Paste
                </button>
                <button onClick={handleClear} className="hover-glow" title="Clear input" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', transition: 'all 0.2s' }}>
                  <Trash2 size={14} color="var(--critical)" /> Clear
                </button>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(168, 85, 247, 0.1)', padding: '6px 16px', borderRadius: '20px', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                <Sparkles size={14} color="var(--accent-neon)" />
                <span className="glow-text" style={{ color: 'var(--accent-neon)', fontWeight: 600, letterSpacing: '0.5px', fontSize: '13px', whiteSpace: 'nowrap' }}>AI Optimized Output</span>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button onClick={handleCopyOutput} className="hover-glow" title="Copy to clipboard" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', transition: 'all 0.2s' }}>
                  <Copy size={14} color="var(--success)" /> Copy
                </button>

                <button 
                  onClick={() => setShowCommitModal(true)} 
                  className="neon-btn" 
                  title="Push directly to GitHub repo"
                  style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, borderRadius: '8px', letterSpacing: '0.5px' }}
                  disabled={!selectedRepo}
                >
                  <UploadCloud size={16} /> PUSH TO GITHUB
                </button>
              </div>
            </div>
          </div>
          <div style={{ flex: 1, padding: '16px' }}>
            <DiffEditor
              height="100%"
              language="javascript"
              original={originalCode}
              modified={aiOptimizedCode}
              theme="vs-dark"
              onMount={handleEditorDidMount}
              options={{
                minimap: { enabled: false },
                readOnly: true,
                originalEditable: true,
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                renderSideBySide: true,
              }}
            />
          </div>
        </section>
      </main>

      {/* Commit Modal */}
      {showCommitModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100000
        }}>
          <div className="glass-panel animate-fade-in" style={{ padding: '32px', width: '400px', borderRadius: '16px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '20px', color: 'var(--accent-neon)' }}>Push to GitHub</h2>
              <button onClick={() => setShowCommitModal(false)} className="icon-btn" style={{ padding: '4px' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>Repository</label>
                <div style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid var(--border)', color: 'white' }}>
                  {selectedRepo ? `${selectedRepo.owner}/${selectedRepo.name}` : 'No repo selected!'}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>Target Branch</label>
                <input 
                  type="text" className="neon-input" 
                  value={commitBranch} onChange={e => setCommitBranch(e.target.value)}
                  placeholder="e.g., main"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>File Path</label>
                <input 
                  type="text" className="neon-input" 
                  value={commitPath} onChange={e => setCommitPath(e.target.value)}
                  placeholder="e.g., src/index.js"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>Commit Message</label>
                <input 
                  type="text" className="neon-input" 
                  value={commitMessage} onChange={e => setCommitMessage(e.target.value)}
                />
              </div>

              <button 
                className="neon-btn" 
                style={{ width: '100%', marginTop: '16px', padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                onClick={handleCommitToGithub}
                disabled={isCommitting}
              >
                {isCommitting ? <Loader size={18} className="spin" /> : <UploadCloud size={18} />}
                {isCommitting ? 'Pushing...' : 'Commit & Push'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
