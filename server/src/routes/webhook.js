const express = require('express');
const router = express.Router();
const githubService = require('../services/githubService');
const aiService = require('../services/aiService');
const User = require('../models/User');

// Endpoint to receive GitHub Webhook payloads
router.post('/payload', async (req, res) => {
  const event = req.headers['x-github-event'];
  const payload = req.body;

  // We only want to trigger the AI review when a Pull Request is opened or synchronized
  if (event === 'pull_request' && (payload.action === 'opened' || payload.action === 'synchronize')) {
    const { owner, name: repo } = payload.repository;
    const pull_number = payload.pull_request.number;
    const ref = payload.pull_request.head.sha;

    console.log(`Received PR event for ${owner.login}/${repo} #${pull_number}`);

    // Acknowledge the webhook immediately so GitHub doesn't timeout
    res.status(200).send('Webhook received, processing AI review...');

    try {
      // Find a user who has a github token configured to use as the bot
      const botUser = await User.findOne({ githubToken: { $ne: null } });
      if (!botUser) {
        console.error('No configured GitHub token found in database. Cannot process webhook.');
        return;
      }
      const token = botUser.githubToken;

      // 1. Fetch the files that were changed in this PR
      const files = await githubService.getPullRequestFiles(token, owner.login, repo, pull_number);
      
      let aggregatedReview = `## Automated AI Code Review (Antigravity Model)\n\n`;

      // 2. Loop through each changed file and review it
      for (const file of files) {
        // Skip deleted files or non-code files
        if (file.status === 'removed') continue;
        
        console.log(`Analyzing file: ${file.filename}`);
        const content = await githubService.getFileContent(token, owner.login, repo, file.filename, ref);
        
        if (content) {
          // Extract language from file extension (simple approach)
          const ext = file.filename.split('.').pop();
          const review = await aiService.reviewCode(content, ext);
          
          aggregatedReview += `### File: \`${file.filename}\`\n\n${review}\n\n---\n\n`;
        }
      }

      // 3. Post the final aggregated AI review as a comment on the PR
      await githubService.postReviewComment(token, owner.login, repo, pull_number, aggregatedReview);
      console.log('AI Review successfully completed and posted!');

    } catch (error) {
      console.error('Failed to process PR webhook:', error);
    }
  } else {
    // Ignore other events
    res.status(200).send('Event ignored');
  }
});

module.exports = router;
