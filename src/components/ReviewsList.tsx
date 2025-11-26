import './ReviewsList.css';

interface Review {
    id: number;
    filename: string;
    language: string;
    score: number;
    summary: string;
    created_at: string;
}

interface ReviewsListProps {
    reviews: Review[];
    onViewReview: (id: number) => void;
    onRefresh: () => void;
}

const ReviewsList: React.FC<ReviewsListProps> = ({ reviews, onViewReview, onRefresh }) => {
    const getScoreBadge = (score: number) => {
        if (score >= 8) return 'badge-success';
        if (score >= 5) return 'badge-warning';
        return 'badge-error';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="reviews-list-container">
            <div className="reviews-header">
                <h2>Code Review Reports</h2>
                <button className="btn btn-secondary" onClick={onRefresh}>
                    Refresh
                </button>
            </div>

            {reviews.length === 0 ? (
                <div className="card text-center empty-state">
                    <p className="empty-icon">📝</p>
                    <h3>No Reviews Yet</h3>
                    <p className="text-muted">Upload a code file to get started</p>
                </div>
            ) : (
                <div className="reviews-grid">
                    {reviews.map((review) => (
                        <div
                            key={review.id}
                            className="review-card card"
                            onClick={() => onViewReview(review.id)}
                        >
                            <div className="review-card-header">
                                <h3 className="review-filename">{review.filename}</h3>
                                <span className={`badge ${getScoreBadge(review.score)}`}>
                                    {review.score}/10
                                </span>
                            </div>

                            <p className="review-summary">{review.summary}</p>

                            <div className="review-meta">
                                <span className="review-language">{review.language}</span>
                                <span className="review-date">{formatDate(review.created_at)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ReviewsList;
