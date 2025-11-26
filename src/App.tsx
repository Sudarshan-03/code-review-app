import { useState, useEffect } from 'react';
import './App.css';
import FileUpload from './components/FileUpload';
import ReviewsList from './components/ReviewsList';
import ReviewDetail from './components/ReviewDetail';

const API_URL = 'http://localhost:3001/api';

function App() {
  const [view, setView] = useState('upload'); // 'upload', 'list', 'detail'
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const [reviews, setReviews] = useState([]);

  const loadReviews = async () => {
    try {
      const response = await fetch(`${API_URL}/reviews`);
      const data = await response.json();
      setReviews(data);
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
  };

  useEffect(() => {
    if (view === 'list') {
      loadReviews();
    }
  }, [view]);

  const handleUploadSuccess = (reviewId) => {
    setSelectedReviewId(reviewId);
    setView('detail');
  };

  const handleViewReview = (reviewId) => {
    setSelectedReviewId(reviewId);
    setView('detail');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI Code Review System</h1>
        <nav className="nav-tabs">
          <button
            className={`nav-tab ${view === 'upload' ? 'active' : ''}`}
            onClick={() => setView('upload')}
          >
            Upload Code
          </button>
          <button
            className={`nav-tab ${view === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
          >
            View Reports
          </button>
        </nav>
      </header>

      <main className="app-main container">
        {view === 'upload' && (
          <FileUpload onSuccess={handleUploadSuccess} />
        )}

        {view === 'list' && (
          <ReviewsList
            reviews={reviews}
            onViewReview={handleViewReview}
            onRefresh={loadReviews}
          />
        )}

        {view === 'detail' && selectedReviewId && (
          <ReviewDetail
            reviewId={selectedReviewId}
            onBack={() => setView('list')}
          />
        )}
      </main>

    </div>
  );
}

export default App;
