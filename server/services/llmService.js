import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Detect programming language from filename
const detectLanguage = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    const langMap = {
        'js': 'JavaScript',
        'jsx': 'JavaScript (React)',
        'ts': 'TypeScript',
        'tsx': 'TypeScript (React)',
        'py': 'Python',
        'java': 'Java',
        'cpp': 'C++',
        'c': 'C',
        'cs': 'C#',
        'go': 'Go',
        'rs': 'Rust',
        'rb': 'Ruby',
        'php': 'PHP',
        'swift': 'Swift',
        'kt': 'Kotlin',
    };
    return langMap[ext] || 'Unknown';
};

// Analyze code using Gemini
export const analyzeCode = async (code, filename) => {
    try {
        const language = detectLanguage(filename);

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `You are an expert code reviewer. Analyze the following ${language} code and provide a comprehensive review.

CODE TO REVIEW:
\`\`\`${language.toLowerCase()}
${code}
\`\`\`

Provide your analysis in the following JSON format (respond ONLY with valid JSON, no markdown):
{
  "score": <number 1-10>,
  "summary": "<brief 1-2 sentence overall assessment>",
  "strengths": ["<positive aspect 1>", "<positive aspect 2>", ...],
  "issues": [
    {
      "severity": "<critical|high|medium|low>",
      "category": "<readability|structure|performance|security|bug|best-practice>",
      "title": "<issue title>",
      "description": "<detailed description>",
      "suggestion": "<how to fix it>"
    }
  ],
  "suggestions": ["<actionable improvement 1>", "<actionable improvement 2>", ...]
}

Focus on:
1. Code structure and organization
2. Readability and maintainability
3. Best practices and design patterns
4. Potential bugs or logic errors
5. Security concerns
6. Performance considerations

Be specific and provide actionable feedback.`;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        // Parse JSON response, handling potential markdown wrapping
        let jsonText = text.trim();
        if (jsonText.startsWith('```json')) {
            jsonText = jsonText.replace(/^```json\n/, '').replace(/\n```$/, '');
        } else if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/^```\n/, '').replace(/\n```$/, '');
        }

        const analysis = JSON.parse(jsonText);

        return {
            language,
            analysis
        };
    } catch (error) {
        console.error('Error analyzing code:', error);
        throw new Error(`Failed to analyze code: ${error.message}`);
    }
};

export { detectLanguage };
