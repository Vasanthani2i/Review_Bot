import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

interface Review {
  id: string;
  prNumber: number;
  commitSha: string;
  repository: {
    owner: string;
    name: string;
  };
  createdAt: string;
}

interface Finding {
  id: string;
  file: string;
  line: number;
  message: string;
  severity: string;
  rule: {
    name: string;
    description: string;
  };
}

const App = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/reviews')
      .then((res) => res.json())
      .then((data) => setReviews(data))
      .catch((err) => console.error('Failed to fetch reviews:', err));
  }, []);

  useEffect(() => {
    if (selectedReviewId) {
      fetch(`http://localhost:3000/api/reviews/${selectedReviewId}/findings`)
        .then((res) => res.json())
        .then((data) => setFindings(data))
        .catch((err) => console.error('Failed to fetch findings:', err));
    } else {
      setFindings([]);
    }
  }, [selectedReviewId]);

  return (
    <div style={{ padding: '20px', display: 'flex' }}>
      <div style={{ flex: 1 }}>
        <h1>CodeReview Bot Dashboard</h1>
        <h2>Recent PR Reviews</h2>
        <ul>
          {reviews.map((review) => (
            <li key={review.id} onClick={() => setSelectedReviewId(review.id)} style={{ cursor: 'pointer', color: selectedReviewId === review.id ? 'blue' : 'black' }}>
              {review.repository.owner}/{review.repository.name} - PR #{review.prNumber} 
              (SHA: {review.commitSha.substring(0, 7)})
            </li>
          ))}
        </ul>
      </div>
      <div style={{ flex: 1, paddingLeft: '20px' }}>
        <h2>Findings</h2>
        {selectedReviewId ? (
          findings.length > 0 ? (
            <ul>
              {findings.map((f) => (
                <li key={f.id}>
                  <strong>[{f.severity.toUpperCase()}]</strong> {f.message} in {f.file}:{f.line}
                  <br />
                  <small>Rule: {f.rule.name} - {f.rule.description}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p>No findings for this review.</p>
          )
        ) : (
          <p>Select a review to see findings.</p>
        )}
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
