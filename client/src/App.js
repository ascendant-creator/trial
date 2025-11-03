import React, { useState } from 'react';
import './App.css';
import LoginPage from './pages/LoginPage';
import QuizList from './components/QuizList';
import Quiz from './components/Quiz';
import Results from './components/Results';

function App() {
    const [token, setToken] = useState(null); 
    const [view, setView] = useState('list');
    const [selectedQuizId, setSelectedQuizId] = useState(null);
    const [finalScore, setFinalScore] = useState({ score: 0, total: 0 });

    const handleLoginSuccess = (newToken) => {
        setToken(newToken);
    };

    const handleQuizStart = (quizId) => {
        setSelectedQuizId(quizId);
        setView('quiz');
    };

    const handleQuizSubmit = (score, total) => {
        setFinalScore({ score, total });
        setView('results');
    };
    
    const handleReturnToList = () => {
        setView('list');
        setSelectedQuizId(null);
    }

    if (!token) {
        return <LoginPage onLoginSuccess={handleLoginSuccess} />;
    }

    return (
        <div className="App">
            <header className="App-header">
                <h1>Quiz Master 🧠</h1>
            </header>
            <main>
                {view === 'list' && <QuizList onQuizSelect={handleQuizStart} />}
                {view === 'quiz' && <Quiz quizId={selectedQuizId} onQuizSubmit={handleQuizSubmit} />}
                {view === 'results' && <Results score={finalScore.score} total={finalScore.total} onRetry={handleReturnToList} />}
            </main>
        </div>
    );
}

export default App;