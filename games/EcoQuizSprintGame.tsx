import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/apiService';
import { quizSprintQuestions } from '../services/mockData';
import { QuizSprintQuestion } from '../types';
import Card from '../components/Card';
import MiniLeaderboard from '../components/MiniLeaderboard';

type GameState = 'intro' | 'playing' | 'finished';

const shuffleArray = (array: any[]) => {
  return [...array].sort(() => Math.random() - 0.5);
};

const EcoQuizSprintGame: React.FC = () => {
    const { user, updateUser } = useAuth();
    const [gameState, setGameState] = useState<GameState>('intro');
    const [questions, setQuestions] = useState<QuizSprintQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [timeLeft, setTimeLeft] = useState(90);
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [finalScore, setFinalScore] = useState(0);

    const handleStartGame = () => {
        setQuestions(shuffleArray(quizSprintQuestions));
        setCurrentQuestionIndex(0);
        setScore(0);
        setTimeLeft(90);
        setStreak(0);
        setGameState('playing');
        setFeedback(null);
    };

    const handleGameOver = useCallback(async (finalScoreValue?: number) => {
        const scoreToSubmit = finalScoreValue !== undefined ? finalScoreValue : score;
        setFinalScore(scoreToSubmit);
        setGameState('finished');
        if (user && scoreToSubmit > 0) {
            const updatedUser = await api.submitQuizSprintScore(user.id, scoreToSubmit);
            updateUser(updatedUser);
        }
    }, [user, score, updateUser]); // score is a dependency here for when time runs out

    useEffect(() => {
        if (gameState === 'playing' && timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (gameState === 'playing' && timeLeft === 0) {
            handleGameOver();
        }
    }, [gameState, timeLeft, handleGameOver]);

    const handleAnswerClick = (selectedAnswer: string) => {
        if (feedback) return; // Prevent multiple clicks

        let newScore = score;
        let newStreak = streak;

        const isCorrect = questions[currentQuestionIndex].correctAnswer === selectedAnswer;
        if (isCorrect) {
            const bonus = Math.min(5, newStreak); // Max bonus of +5 points
            newScore += 1 + bonus;
            newStreak += 1;
            setFeedback('correct');
        } else {
            newStreak = 0; // Reset streak on incorrect answer
            newScore -= 1;
            setFeedback('incorrect');
        }
        setScore(newScore);
        setStreak(newStreak);

        setTimeout(() => {
            if (currentQuestionIndex < questions.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
                setFeedback(null);
            } else {
                handleGameOver(newScore); // End game with the most up-to-date score
            }
        }, 1000);
    };

    if (gameState === 'intro') {
        return (
            <Card className="text-center">
                <h1 className="text-4xl font-bold text-green-primary mb-4">Eco-Quiz Sprint ⚡️</h1>
                <p className="text-lg text-gray-600 mb-6">Answer as many environmental questions as you can in 90 seconds. Think fast and score high!</p>
                <button onClick={handleStartGame} className="bg-yellow-accent text-gray-dark font-bold py-3 px-8 rounded-full text-lg hover:bg-yellow-500 transition">
                    Start Sprint!
                </button>
            </Card>
        );
    }
    
    if (gameState === 'finished') {
        return (
             <div className="grid md:grid-cols-2 gap-8">
                <Card className="text-center">
                    <h2 className="text-3xl font-bold mb-4">Sprint Complete!</h2>
                    <p className="text-xl">Your final score is <span className="font-bold">{finalScore}</span>.</p>
                    <p className="text-lg mt-2">You've earned <span className="font-bold text-yellow-accent">{finalScore * 8}</span> eco-points!</p>
                    <button onClick={handleStartGame} className="mt-6 bg-green-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-secondary transition">
                        Play Again
                    </button>
                </Card>
                <MiniLeaderboard gameId="game-2" title="Quiz Masters" />
            </div>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];

    return (
        <div className="flex flex-col items-center">
             <Card className="w-full max-w-4xl mb-6">
                <div className="flex justify-between items-center font-bold text-xl">
                    <div>
                        <div className="text-green-primary">Score: {score}</div>
                        {streak > 1 && <div className="text-sm text-yellow-500 animate-pulse">Streak: {streak}x!</div>}
                    </div>
                    <div className="text-red-500">Time: {timeLeft}s</div>
                </div>
            </Card>
            <Card className="w-full max-w-4xl">
                <div className="mb-4 text-center">
                    <p className="text-lg font-semibold">Question {currentQuestionIndex + 1}</p>
                    <h2 className="text-2xl mt-2">{currentQuestion.text}</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    {currentQuestion.options.map(option => (
                        <button 
                            key={option}
                            onClick={() => handleAnswerClick(option)}
                            disabled={!!feedback}
                            className={`w-full text-left p-4 rounded-lg border-2 transition-colors duration-300 disabled:cursor-not-allowed
                                ${feedback === 'correct' && option === currentQuestion.correctAnswer ? 'bg-green-200 border-green-500' : ''}
                                ${feedback === 'incorrect' && option !== currentQuestion.correctAnswer ? 'bg-gray-100 border-gray-300 opacity-50' : ''}
                                ${feedback === 'incorrect' && option === currentQuestion.correctAnswer ? 'bg-green-200 border-green-500' : ''}
                                ${!feedback ? 'bg-white hover:bg-gray-100 border-gray-300' : ''}
                            `}
                        >
                            {option}
                        </button>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default EcoQuizSprintGame;