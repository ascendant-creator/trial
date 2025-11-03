import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = process.env.REACT_APP_API_BASE_URL;

function Quiz({ quizId, onQuizSubmit }) {
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    useEffect(() => {
        const fetchQuestions = async () => {
            const response = await axios.get(`${API_URL}/api/quizzes/${quizId}/questions`);
            setQuestions(response.data);
        };
        fetchQuestions();
    }, [quizId]);

    const handleOptionSelect = (questionId, option) => {
        setAnswers({
            ...answers,
            [questionId]: option,
        });
    };
    
    const handleSubmit = async () => {
        try {
            const response = await axios.post(`${API_URL}/api/quizzes/submit`, { quizId, answers });
            onQuizSubmit(response.data.score, response.data.total);
        } catch(error) {
            console.error("Error submitting quiz:", error);
        }
    };

    if (questions.length === 0) return <p>Loading questions...</p>;

    const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;
    const currentQuestion = questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === questions.length - 1;

    return (
        <div className="quiz-container">
            <div className="progress-bar-container">
                <motion.div 
                    className="progress-bar" 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                />
            </div>
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentQuestionIndex}
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -50, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <h3>Question {currentQuestionIndex + 1}/{questions.length}</h3>
                    <h4>{currentQuestion.question_text}</h4>
                    <div className="options">
                        {currentQuestion.options.map((option, index) => (
                            <motion.button
                                key={index}
                                className={`option-btn ${answers[currentQuestion.id] === option ? 'selected' : ''}`}
                                onClick={() => handleOptionSelect(currentQuestion.id, option)}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                {option}
                            </motion.button>
                        ))}
                    </div>
                    {isLastQuestion ? (
                        <motion.button onClick={handleSubmit} disabled={!answers[currentQuestion.id]} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            Submit Quiz
                        </motion.button>
                    ) : (
                        <motion.button onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)} disabled={!answers[currentQuestion.id]} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            Next Question
                        </motion.button>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

export default Quiz;