
import React, { useState, useEffect } from 'react';
import * as api from '../services/apiService';
import { Quiz } from '../types';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';

const QuizzesPage: React.FC = () => {
    const { user, updateUser } = useAuth();
    const [dailyQuiz, setDailyQuiz] = useState<Quiz | null>(null);
    const [nextDayTopic, setNextDayTopic] = useState<string | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [score, setScore] = useState(0);
    const [quizFinished, setQuizFinished] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const loadDailyQuiz = async () => {
            setLoading(true);
            const { dailyQuiz, nextDayTopic } = await api.fetchDailyQuizDetails();
            setDailyQuiz(dailyQuiz);
            setNextDayTopic(nextDayTopic);

            const today = new Date().toISOString().split('T')[0];
            const completedToday = localStorage.getItem(`dailyQuiz-${today}-${user.id}`);
            if (completedToday) {
                setQuizFinished(true);
            }
            
            setLoading(false);
        };
        loadDailyQuiz();
    }, [user]);

    const handleAnswerSubmit = () => {
        if (!dailyQuiz || selectedAnswer === null) return;
        
        const correctAnswer = dailyQuiz.questions[currentQuestionIndex].correctAnswer;
        const correct = selectedAnswer === correctAnswer;
        setIsCorrect(correct);
        if (correct) {
            setScore(prev => prev + 1);
        }

        setTimeout(() => {
            if (currentQuestionIndex < dailyQuiz.questions.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
                setSelectedAnswer(null);
                setIsCorrect(null);
            } else {
                finishQuiz();
            }
        }, 1500);
    };

    const finishQuiz = async () => {
        if (!user) return;
        
        const pointsPerCorrectAnswer = 10;
        const updatedUser = await api.submitQuizResult(user.id, score, pointsPerCorrectAnswer);
        updateUser(updatedUser);
        
        const today = new Date().toISOString().split('T')[0];
        localStorage.setItem(`dailyQuiz-${today}-${user.id}`, 'true');
        
        setQuizFinished(true);
    }
    
    if (loading) return <div className="text-center p-8">Loading today's quiz...</div>;
    
    if (!dailyQuiz) return <div className="text-center p-8">Could not load quiz. Please try again later.</div>;


    if (quizFinished) {
        const today = new Date().toISOString().split('T')[0];
        const hasCompletedToday = !!localStorage.getItem(`dailyQuiz-${today}-${user.id}`);

        return (
            <Card className="text-center">
                <h2 className="text-3xl font-bold mb-4">{hasCompletedToday ? "Today's Quiz Complete!" : "Quiz Finished!"}</h2>
                <p className="text-xl mb-6">
                    {hasCompletedToday 
                        ? "You've already conquered today's challenge. Great job!" 
                        : `You scored ${score} out of ${dailyQuiz.questions.length} and earned ${score * 10} eco-points!`}
                </p>
                <div className="bg-green-light p-4 rounded-lg">
                    <p className="text-lg font-semibold text-green-primary">Get Ready for Tomorrow!</p>
                    <p className="text-gray-700">The next quiz topic is: <span className="font-bold">{nextDayTopic}</span></p>
                </div>
            </Card>
        );
    }
    
    const currentQuestion = dailyQuiz.questions[currentQuestionIndex];

    return (
        <div>
            <h1 className="text-3xl font-bold text-center mb-2">Today's Daily Quiz</h1>
            <h2 className="text-xl font-semibold text-center text-gray-600 mb-6">{dailyQuiz.title}</h2>
            <Card>
                <div className="mb-4">
                    <p className="text-lg font-semibold">Question {currentQuestionIndex + 1}/{dailyQuiz.questions.length}</p>
                    <h2 className="text-2xl mt-2">{currentQuestion.text}</h2>
                </div>
                <div className="space-y-4">
                    {currentQuestion.options.map(option => {
                        const isSelected = selectedAnswer === option;
                        let buttonClass = 'w-full text-left p-4 rounded-lg border-2 transition-colors duration-300';
                        if (isCorrect !== null && isSelected) {
                            buttonClass += isCorrect ? ' bg-green-200 border-green-500' : ' bg-red-200 border-red-500';
                        } else if (isCorrect !== null && option === currentQuestion.correctAnswer) {
                            buttonClass += ' bg-green-200 border-green-500';
                        } else if (isSelected) {
                             buttonClass += ' bg-yellow-100 border-yellow-accent';
                        }
                        else {
                            buttonClass += ' bg-white hover:bg-gray-100 border-gray-300';
                        }

                        return (
                        <button 
                            key={option} 
                            onClick={() => setSelectedAnswer(option)}
                            disabled={isCorrect !== null}
                            className={buttonClass}
                        >
                            {option}
                        </button>
                    )})}
                </div>
                <div className="mt-6 text-right">
                    <button 
                        onClick={handleAnswerSubmit} 
                        disabled={selectedAnswer === null || isCorrect !== null}
                        className="bg-green-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-secondary transition disabled:bg-gray-400"
                    >
                        {isCorrect !== null ? (isCorrect ? 'Correct!' : 'Incorrect') : 'Submit'}
                    </button>
                </div>
            </Card>
        </div>
    );
};

export default QuizzesPage;