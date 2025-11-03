import React from 'react';

function Results({ score, total, onRetry }) {
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    return (
        <div className="results-container">
            <h2>Quiz Complete!</h2>
            <p>You scored {score} out of {total}.</p>
            <h3>Your score: {percentage}%</h3>
            <button onClick={onRetry}>Try Another Quiz</button>
        </div>
    );
}

export default Results;