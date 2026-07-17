const { GoogleGenAI } = require('@google/genai');

class AiService {
  constructor() {
    // Initialize the GenAI SDK
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async reviewCode(codeContext, language) {
    const prompt = `
      You are an expert, strict, enterprise-level AI Code Reviewer.
      Please review the following ${language} code.
      
      You must evaluate the code based on the following criteria:
      1. CRITICAL: Security Vulnerabilities & Bugs
      2. WARNING: Code Smells & Bad Practices
      3. OPTIMIZATION: Performance Improvements & Modern Syntax
      
      Format your response in Markdown, using headers, bullet points, and code blocks where appropriate.
      At the end of your review, provide a "Competency Matrix" score (0-10) for Security, Performance, and Readability.
      
      Code to Review:
      \`\`\`${language}
      ${codeContext}
      \`\`\`
    `;

    try {
      // Use gemini-1.5-pro for deep reasoning and massive context window
      const response = await this.ai.models.generateContent({
        model: 'gemini-1.5-pro',
        contents: prompt,
      });
      
      return response.text;
    } catch (error) {
      console.error('Error generating AI review:', error);
      return 'An error occurred while generating the code review. Please try again.';
    }
  }
}

module.exports = new AiService();
