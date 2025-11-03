import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

const API_URL = process.env.REACT_APP_API_BASE_URL;

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2
        }
    }
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1
    }
};

function QuizList({ onQuizSelect }) {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const response = await axios.get(`${API_URL}/api/quizzes`);
                setQuizzes(response.data);
            } catch (error) {
                console.error("Error fetching quizzes:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchQuizzes();
    }, []);

    if (loading) return <p>Loading quizzes...</p>;

    return (
        <motion.div 
            className="quiz-list"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <h2>Available Quizzes</h2>
            {quizzes.map((quiz) => (
                <motion.div key={quiz.id} className="quiz-card" variants={itemVariants}>
                    <h3>{quiz.title}</h3>
                    <p>{quiz.description}</p>
                    <motion.button 
                        onClick={() => onQuizSelect(quiz.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        Start Quiz
                    </motion.button>
                </motion.div>
            ))}
        </motion.div>
    );
}

export default QuizList;