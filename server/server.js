import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';
import { analyzeCode } from './services/llmService.js';
import { createReview, getReview, getAllReviews, deleteReview } from './db/database.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        // Accept common code file extensions
        const allowedExts = /\.(js|jsx|ts|tsx|py|java|cpp|c|cs|go|rs|rb|php|swift|kt|html|css)$/i;
        if (allowedExts.test(file.originalname)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Please upload a code file.'));
        }
    }
});

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'API is running' });
});

// Upload and analyze code file
app.post('/api/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Check if API key is configured
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
            return res.status(500).json({
                error: 'API key not configured',
                message: 'Please set GEMINI_API_KEY in your .env file'
            });
        }

        const filePath = req.file.path;
        const filename = req.file.originalname;

        // Read file content
        const code = fs.readFileSync(filePath, 'utf-8');

        // Analyze with LLM
        const { language, analysis } = await analyzeCode(code, filename);

        // Save to database
        const reviewId = createReview(
            filename,
            language,
            code.length,
            analysis,
            analysis.score,
            analysis.summary
        );

        // Clean up uploaded file
        fs.unlinkSync(filePath);

        res.json({
            success: true,
            reviewId,
            filename,
            language,
            score: analysis.score,
            summary: analysis.summary
        });

    } catch (error) {
        console.error('Upload error:', error);

        // Clean up file on error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            error: 'Failed to analyze code',
            message: error.message
        });
    }
});

// Get all reviews (summary list)
app.get('/api/reviews', (req, res) => {
    try {
        const reviews = getAllReviews();
        res.json(reviews);
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({
            error: 'Failed to fetch reviews',
            message: error.message
        });
    }
});

// Get specific review by ID
app.get('/api/reviews/:id', (req, res) => {
    try {
        const review = getReview(req.params.id);

        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }

        res.json(review);
    } catch (error) {
        console.error('Get review error:', error);
        res.status(500).json({
            error: 'Failed to fetch review',
            message: error.message
        });
    }
});

// Delete review
app.delete('/api/reviews/:id', (req, res) => {
    try {
        const deleted = deleteReview(req.params.id);

        if (!deleted) {
            return res.status(404).json({ error: 'Review not found' });
        }

        res.json({ success: true, message: 'Review deleted' });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({
            error: 'Failed to delete review',
            message: error.message
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Code Review API Server running on http://localhost:${PORT}`);
    console.log(`📊 API endpoints:`);
    console.log(`   POST   /api/upload       - Upload code file for review`);
    console.log(`   GET    /api/reviews      - Get all reviews`);
    console.log(`   GET    /api/reviews/:id  - Get specific review`);
    console.log(`   DELETE /api/reviews/:id  - Delete review`);
    console.log(`\n💡 Make sure to configure GEMINI_API_KEY in .env file\n`);
});

export default app;
