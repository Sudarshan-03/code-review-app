# AI Code Review System

A full-stack application that uses AI (Google Gemini) to automatically analyze code and provide detailed reviews with actionable feedback.

## Features

✅ **Backend API** (Express.js + SQLite)
- File upload endpoint
- Google Gemini LLM integration
- Database storage for review history
- RESTful API design

✅ **AI-Powered Analysis**
- Intelligent code review using Google Gemini
- Analysis of structure, readability, and best practices
- Bug detection and security concerns
- Detailed suggestions with code examples

✅ **Frontend Dashboard** (React + TypeScript)
- Clean, professional UI
- Drag-and-drop file upload
- Review history dashboard
- Detailed analysis view

## Technology Stack

**Backend:**
- Node.js + Express
- Google Generative AI (Gemini)
- SQLite3 database
- Multer for file uploads

**Frontend:**
- React 18 + TypeScript
- Vite for build tooling
- Modern CSS with custom properties

## Setup Instructions

### 1. Get Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` file and add your API key:
```
GEMINI_API_KEY=your_actual_api_key_here
PORT=3001
NODE_ENV=development
DATABASE_PATH=./db/reviews.db
```

Start the backend server:
```bash
npm run dev
```

Backend will run on **http://localhost:3001**

### 3. Frontend Setup

In a new terminal:
```bash
# From project root
npm install
npm run dev
```

Frontend will run on **http://localhost:5173**

## Usage

1. **Upload Code**: Navigate to "Upload Code" tab and drag-drop or browse for a code file
2. **Get Analysis**: Click "Analyze Code" - the AI will review your code
3. **View Report**: See detailed analysis with:
   - Overall quality score (1-10)
   - Identified issues with severity levels
   - Code strengths
   - Actionable recommendations
4. **Review History**: Access "View Reports" to see all past reviews

## Supported Languages

JavaScript, TypeScript, Python, Java, C++, C#, Go, Rust, Ruby, PHP, Swift, Kotlin, and more

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload code file for review |
| GET | `/api/reviews` | Get all reviews (summary) |
| GET | `/api/reviews/:id` | Get detailed review |
| DELETE | `/api/reviews/:id` | Delete a review |
| GET | `/api/health` | Health check |

## Project Structure

```
code-review-app/
├── server/               # Backend API
│   ├── server.js        # Express server
│   ├── services/
│   │   └── llmService.js    # Gemini integration
│   ├── db/
│   │   └── database.js      # SQLite layer
│   └── uploads/         # Temporary file storage
│
├── src/                 # Frontend
│   ├── App.tsx          # Main app component
│   ├── components/
│   │   ├── FileUpload.tsx   # Upload interface
│   │   ├── ReviewsList.tsx  # Dashboard view
│   │   └── ReviewDetail.tsx # Full review display
│   └── index.css        # Design system
```

## LLM Analysis Features

The AI reviews code for:
- **Structure & Organization**: Modularity, separation of concerns
- **Readability**: Naming conventions, complexity, comments
- **Best Practices**: Language-specific patterns and conventions
- **Potential Bugs**: Logic errors, type issues, edge cases
- **Security**: Common vulnerabilities and risks
- **Performance**: Optimization opportunities

## Development

**Backend development mode:**
```bash
cd server
npm run dev  # Auto-reloads on changes
```

**Frontend development mode:**
```bash
npm run dev  # Hot module replacement enabled
```

## Notes

- **API Key Security**: Never commit your `.env` file
- **File Size Limit**: 5MB per file
- **Database**: SQLite file created automatically on first run
- **CORS**: Enabled for localhost:5173

## License

MIT
# code-review-app
