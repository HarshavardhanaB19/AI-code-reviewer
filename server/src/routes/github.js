const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { Octokit } = require('octokit');

// Helper to get Octokit instance for user
const getOctokit = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.githubToken) {
    throw new Error('GitHub token not found. Please add it in Settings.');
  }
  return new Octokit({ auth: user.githubToken });
};

// Save GitHub Token
router.post('/token', async (req, res) => {
  const { userId, githubToken } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.githubToken = githubToken;
    await user.save();
    res.json({ message: 'GitHub token saved successfully' });
  } catch (error) {
    console.error("Save Token Error:", error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if token exists
router.get('/token/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    res.json({ hasToken: !!(user && user.githubToken) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get User Repositories
router.get('/repos/:userId', async (req, res) => {
  try {
    const octokit = await getOctokit(req.params.userId);
    // Fetch repositories user has access to
    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      sort: 'updated',
      per_page: 50,
    });
    const repos = data.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      owner: repo.owner.login,
      private: repo.private,
      updated_at: repo.updated_at
    }));
    res.json(repos);
  } catch (error) {
    console.error("Fetch Repos Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Get Open Pull Requests for a Repo
router.get('/prs/:userId/:owner/:repo', async (req, res) => {
  try {
    const octokit = await getOctokit(req.params.userId);
    const { data } = await octokit.rest.pulls.list({
      owner: req.params.owner,
      repo: req.params.repo,
      state: 'open',
    });
    
    const prs = data.map(pr => ({
      number: pr.number,
      title: pr.title,
      user: pr.user.login,
      created_at: pr.created_at,
    }));
    res.json(prs);
  } catch (error) {
    console.error("Fetch PRs Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Get Pull Request Diff
router.get('/pr/:userId/:owner/:repo/:pull_number/diff', async (req, res) => {
  try {
    const octokit = await getOctokit(req.params.userId);
    const { data } = await octokit.rest.pulls.get({
      owner: req.params.owner,
      repo: req.params.repo,
      pull_number: parseInt(req.params.pull_number),
      mediaType: {
        format: "diff",
      },
    });
    res.json({ diff: data });
  } catch (error) {
    console.error("Fetch PR Diff Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Commit code changes directly to GitHub
router.post('/commit', async (req, res) => {
  const { userId, owner, repo, branch, path, message, content } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user || !user.githubToken) {
      return res.status(401).json({ message: 'GitHub token not found.' });
    }

    const githubService = require('../services/githubService');
    const result = await githubService.commitFileChange(
      user.githubToken,
      owner,
      repo,
      branch,
      path,
      message || `🤖 AI Auto-Fix applied by Antigravity`,
      content
    );

    res.json({ success: true, commitUrl: result.commit.html_url });
  } catch (error) {
    console.error("Commit API Error:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
