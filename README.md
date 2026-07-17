# 🚀 Antigravity AI Code Reviewer

An autonomous, full-stack AI Code Review application that integrates directly with GitHub to analyze, review, and remediate code automatically. 

Built with **React**, **Node.js**, **Express**, and powered by **Google Gemini 1.5 Pro**.

## ✨ Features

*   **🤖 Autonomous GitHub Webhooks:** Listens to your repositories for new Pull Requests and automatically drops a beautifully formatted, highly intelligent code review as a PR comment within seconds.
*   **🛠️ Autonomous Code Remediation (Auto-Fix):** Don't just read the review—click the "Push to GitHub" button in the dashboard to inject the AI's optimized code directly back into your branch as a new commit.
*   **💻 Interactive Dashboard:** A sleek, glassmorphic UI built with React, featuring a live dual-pane Monaco Diff Editor to compare your original code against the AI's optimized output.
*   **🔐 Secure Credential Management:** Store your GitHub Personal Access Tokens and Gemini API Keys securely in MongoDB via the Settings dashboard.
*   **⚡ Real-Time Repository Sync:** Fetches your GitHub repositories, branches, and active Pull Requests dynamically.

## 🏗️ Architecture

*   **Frontend:** React, Vite, Lucide Icons, Monaco Editor (for diffs)
*   **Backend:** Node.js, Express, MongoDB (Mongoose)
*   **Integrations:** GitHub REST API (Octokit), Google GenAI SDK (Gemini)
*   **Tunneling:** Ngrok (for local webhook testing)

## 🚀 Getting Started

### Prerequisites
*   Node.js & npm
*   MongoDB running locally or via Atlas
*   Google Gemini API Key
*   GitHub Personal Access Token (with `repo` scope)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YourUsername/ai-code-reviewer.git
   cd ai-code-reviewer
   ```

2. **Install Backend Dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Variables:**
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_gemini_api_key_here
   MONGO_URI=mongodb://localhost:27017/ai-reviewer
   ```

5. **Start the Development Servers:**
   *Terminal 1 (Backend):*
   ```bash
   cd server
   npm run dev
   ```
   *Terminal 2 (Frontend):*
   ```bash
   cd client
   npm run dev
   ```

## 🎯 How it Works

1.  **Configure:** Log into the dashboard and save your GitHub PAT in Settings.
2.  **Connect Webhooks:** Use Ngrok to expose your backend and add the webhook URL to your GitHub repository settings.
3.  **Review:** Open a PR on GitHub. The server intercepts the webhook, fetches the code via Octokit, analyzes it with Gemini, and posts the results back to the PR!
4.  **Remediate:** Use the dashboard to select a repo and file, review the AI's optimized code, and click "Push to GitHub" to automatically commit the fix!

---
*Built with ❤️ and AI.*
