import { useState, useEffect } from 'react';
import './ReviewDetail.css';

const API_URL = 'http://localhost:3001/api';

interface Issue {
    severity: string;
    category: string;
    title: string;
    description: string;
    suggestion: string;
}

interface Analysis {
    score: number;
    summary: string;
    strengths: string[];
    issues: Issue[];
    suggestions: string[];
}

interface Review {
    id: number;
    filename: string;
    language: string;
    code_length: number;
    analysis: Analysis;
    score: number;
    summary: string;
    created_at: string;
}

interface ReviewDetailProps {
    reviewId: number;
    onBack: () => void;
}

const ReviewDetail: React.FC<ReviewDetailProps> = ({ reviewId, onBack }) => {
    const [review, setReview] = useState<Review | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadReview();
    }, [reviewId]);

    const loadReview = async () => {
        try {
            const response = await fetch(`${API_URL}/reviews/${reviewId}`);
            if (!response.ok) throw new Error('Failed to load review');
            const data = await response.json();
            setReview(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityBadge = (severity: string) => {
        const map: any = {
            'critical': 'badge-error',
            'high': 'badge-error',
            'medium': 'badge-warning',
            'low': 'badge-success'
        };
        return map[severity] || 'badge-warning';
    };

    if (loading) {
        return (
            <div className="review-detail-container">
                <div className="card text-center">
                    <p>Loading review...</p>
                </div>
            </div>
        );
    }

    if (error || !review) {
        return (
            <div className="review-detail-container">
                <div className="card">
                    <p className="error-message">Error: {error || 'Review not found'}</p>
                    <button className="btn btn-secondary mt-2" onClick={onBack}>
                        Back to Reviews
                    </button>
                </div>
            </div>
        );
    }

    const { analysis } = review;

    return (
        <div className="review-detail-container">
            <div className="detail-header">
                <button className="btn btn-secondary" onClick={onBack}>
                    ← Back
                </button>
            </div>

            <div className="detail-grid">
                <div className="detail-main">
                    {/* Overall Score */}
                    <div className="card">
                        <div className="score-section">
                            <div className="score-badge-large">
                                <span className="score-number">{analysis.score}</span>
                                <span className="score-max">/10</span>
                            </div>
                            <div>
                                <h2>{review.filename}</h2>
                                <p className="text-muted">{analysis.summary}</p>
                            </div>
                        </div>
                    </div>

                    {/* Issues */}
                    {analysis.issues && analysis.issues.length > 0 && (
                        <div className="card">
                            <h3>Issues Found ({analysis.issues.length})</h3>
                            <div className="issues-list mt-2">
                                {analysis.issues.map((issue, idx) => (
                                    <div key={idx} className="issue-item">
                                        <div className="issue-header">
                                            <h4>{issue.title}</h4>
                                            <div className="issue-badges">
                                                <span className={`badge ${getSeverityBadge(issue.severity)}`}>
                                                    {issue.severity}
                                                </span>
                                                <span className="badge-category">{issue.category}</span>
                                            </div>
                                        </div>
                                        <p className="issue-description">{issue.description}</p>
                                        {issue.suggestion && (
                                            <div className="issue-suggestion">
                                                <strong>💡 Suggestion:</strong> {issue.suggestion}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Strengths */}
                    {analysis.strengths && analysis.strengths.length > 0 && (
                        <div className="card">
                            <h3>✅ Strengths</h3>
                            <ul className="strengths-list mt-2">
                                {analysis.strengths.map((strength, idx) => (
                                    <li key={idx}>{strength}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <div className="detail-sidebar">
                    {/* Metadata */}
                    <div className="card">
                        <h3>File Info</h3>
                        <div className="meta-list mt-2">
                            <div className="meta-item">
                                <span className="meta-label">Language</span>
                                <span className="meta-value">{review.language}</span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">Size</span>
                                <span className="meta-value">{review.code_length} chars</span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">Analyzed</span>
                                <span className="meta-value">
                                    {new Date(review.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Suggestions */}
                    {analysis.suggestions && analysis.suggestions.length > 0 && (
                        <div className="card">
                            <h3>Recommendations</h3>
                            <ul className="suggestions-list mt-2">
                                {analysis.suggestions.map((suggestion, idx) => (
                                    <li key={idx}>{suggestion}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReviewDetail;
