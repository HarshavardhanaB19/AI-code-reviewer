const { Octokit } = require('octokit');

class GithubService {
  // Fetch the files changed in a Pull Request
  async getPullRequestFiles(token, owner, repo, pull_number) {
    const octokit = new Octokit({ auth: token });
    try {
      const { data } = await octokit.rest.pulls.listFiles({
        owner,
        repo,
        pull_number,
      });
      return data;
    } catch (error) {
      console.error('Error fetching PR files:', error);
      throw error;
    }
  }

  // Fetch the raw content of a specific file
  async getFileContent(token, owner, repo, path, ref) {
    const octokit = new Octokit({ auth: token });
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path,
        ref,
      });
      return Buffer.from(data.content, 'base64').toString('utf-8');
    } catch (error) {
      console.error(`Error fetching content for ${path}:`, error);
      return null;
    }
  }

  // Post the AI Review as a comment on the PR
  async postReviewComment(token, owner, repo, pull_number, reviewBody) {
    const octokit = new Octokit({ auth: token });
    try {
      await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: pull_number, // PRs are issues in the GitHub API
        body: reviewBody,
      });
      console.log('Successfully posted AI review to PR!');
    } catch (error) {
      console.error('Error posting review comment:', error);
      throw error;
    }
  }

  // Commit code changes directly to a repository
  async commitFileChange(token, owner, repo, branch, path, message, content) {
    const octokit = new Octokit({ auth: token });
    try {
      // 1. Get the current file SHA so we can replace it (if it exists)
      let sha;
      try {
        const { data } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path,
          ref: branch,
        });
        sha = data.sha;
      } catch (e) {
        // File doesn't exist yet, we will just create it
        if (e.status !== 404) throw e;
      }

      // 2. Commit the new file content
      const { data } = await octokit.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path,
        message,
        content: Buffer.from(content).toString('base64'),
        sha,
        branch,
      });

      console.log(`Successfully committed to ${path} on ${branch}!`);
      return data;
    } catch (error) {
      console.error('Error committing file change:', error);
      throw error;
    }
  }
}

module.exports = new GithubService();
