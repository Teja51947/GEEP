import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/apiService';
import { ecoStrikeItems } from '../services/mockData';
import { EcoStrikeItem, EcoStrikeItemType } from '../types';
import Card from '../components/Card';
import MiniLeaderboard from '../components/MiniLeaderboard';

type GameState = 'intro' | 'playing' | 'finished';

interface FloatingScore {
    id: number;
    value: number;
    top: number;
    left: number;
}

const shuffleArray = <T,>(array: T[]): T[] => [...array].sort(() => Math.random() - 0.5);

const hazards = ecoStrikeItems.filter(i => i.type === EcoStrikeItemType.Hazard);
const helpers = ecoStrikeItems.filter(i => i.type === EcoStrikeItemType.Helper);

const EcoStrikeGame: React.FC = () => {
    const { user, updateUser } = useAuth();
    const [gameState, setGameState] = useState<GameState>('intro');
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [finalScore, setFinalScore] = useState(0);
    const [holes, setHoles] = useState<(EcoStrikeItem | null)[]>(Array(9).fill(null));
    const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);

    const handleStartGame = () => {
        setScore(0);
        setStreak(0);
        setTimeLeft(60);
        setGameState('playing');
    };

    // Using a ref to hold the latest score to avoid stale state in callbacks.
    const scoreRef = React.useRef(score);
    scoreRef.current = score;

    const handleGameOver = useCallback(async (finalScoreValue?: number) => {
        const scoreToSubmit = finalScoreValue !== undefined ? finalScoreValue : scoreRef.current;
        setFinalScore(scoreToSubmit);
        setGameState('finished');
        if (user && scoreToSubmit > 0) {
            const updatedUser = await api.submitEcoStrikeScore(user.id, scoreToSubmit);
            updateUser(updatedUser);
        }
    }, [user, updateUser]); // Removed score from dependencies to prevent stale closures

    useEffect(() => {
        if (gameState !== 'playing') return;

        const gameInterval = setInterval(() => {
            // Find an empty hole to ensure an item always appears if there's space
            const emptyHoleIndexes = holes.map((h, i) => h === null ? i : -1).filter(i => i !== -1);
            if (emptyHoleIndexes.length === 0) return; // No empty holes, wait for next interval
            
            const randomIndex = emptyHoleIndexes[Math.floor(Math.random() * emptyHoleIndexes.length)];
            const newItem = shuffleArray(ecoStrikeItems)[0];

            setHoles(prevHoles => {
                const newHoles = [...prevHoles];
                newHoles[randomIndex] = newItem;
                return newHoles;
            });

            // Make item disappear after a short time
            setTimeout(() => {
                 setHoles(prevHoles => {
                    // Check if the item is still there (i.e., it wasn't clicked)
                    if (prevHoles[randomIndex]?.id === newItem.id) {
                         // If the missed item was a hazard, apply a penalty.
                         if (newItem.type === EcoStrikeItemType.Hazard) {
                             setScore(prev => prev - 1);
                             setStreak(0); // A miss breaks the streak
                             const newFloatingScore: FloatingScore = {
                                id: Date.now(),
                                value: -1,
                                top: Math.floor(randomIndex / 3) * 33 + 15, 
                                left: (randomIndex % 3) * 33 + 15,      
                             };
                             setFloatingScores(prev => [...prev, newFloatingScore]);
                             setTimeout(() => {
                                 setFloatingScores(prev => prev.filter(fs => fs.id !== newFloatingScore.id));
                             }, 1000);
                         }
                         // Remove the item from the hole
                         const newHoles = [...prevHoles];
                         newHoles[randomIndex] = null;
                         return newHoles;
                    }
                    return prevHoles; // No change if item was already clicked
                });
            }, 1500 - Math.min(800, (60 - timeLeft) * 10)); // Item lifespan shortens as game progresses
            
        }, 700 - Math.min(400, (60 - timeLeft) * 6)); // New items appear faster as game progresses

        return () => clearInterval(gameInterval);
    }, [gameState, timeLeft, holes.length]);


    useEffect(() => {
        if (gameState === 'playing' && timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (gameState === 'playing' && timeLeft === 0) {
            handleGameOver();
        }
    }, [gameState, timeLeft, handleGameOver]);

    const handleItemClick = (item: EcoStrikeItem, index: number) => {
        if (!item) return;

        let scoreChange: number;

        if (item.type === EcoStrikeItemType.Hazard) {
            // Correct hit: Award points + streak bonus
            const bonus = Math.min(10, streak * 2); // Streak bonus of +2 per hit, capped at +10
            scoreChange = 10 + bonus;
            setStreak(prev => prev + 1);
        } else {
            // Incorrect hit: Penalize and reset streak
            scoreChange = -5;
            setStreak(0);
        }
        setScore(prev => prev + scoreChange);

        // Add floating score text
        const newFloatingScore: FloatingScore = {
            id: Date.now(),
            value: scoreChange,
            top: Math.floor(index / 3) * 33 + 15, 
            left: (index % 3) * 33 + 15,      
        };
        setFloatingScores(prev => [...prev, newFloatingScore]);
        setTimeout(() => {
            setFloatingScores(prev => prev.filter(fs => fs.id !== newFloatingScore.id));
        }, 1000);

        // Make the clicked item disappear
        setHoles(prev => prev.map((h, i) => (i === index ? null : h)));
    };

    if (gameState === 'intro') {
        return (
            <Card className="text-center animate-fade-in-up">
                <h1 className="text-4xl font-bold text-green-primary mb-2">Eco Strike 💥</h1>
                <p className="text-lg text-gray-600 mb-6">Click the hazards to score points, but avoid the helpful items!</p>
                
                <div className="flex justify-center gap-8 my-6">
                    <div className="p-4 rounded-lg bg-red-100 border-2 border-red-300">
                        <h3 className="font-bold text-red-600">Click These! (Hazards)</h3>
                        <div className="text-4xl mt-2 space-x-2">{hazards.map(h => <span key={h.id}>{h.emoji}</span>)}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-green-100 border-2 border-green-300">
                        <h3 className="font-bold text-green-600">Avoid These! (Helpers)</h3>
                        <div className="text-4xl mt-2 space-x-2">{helpers.map(h => <span key={h.id}>{h.emoji}</span>)}</div>
                    </div>
                </div>

                <button onClick={handleStartGame} className="bg-yellow-accent text-gray-dark font-bold py-3 px-8 rounded-full text-lg hover:bg-yellow-500 transition">
                    Start Striking!
                </button>
            </Card>
        );
    }
    
    if (gameState === 'finished') {
        return (
            <div className="grid md:grid-cols-2 gap-8">
                <Card className="text-center animate-fade-in-up">
                    <h2 className="text-3xl font-bold mb-4">Time's Up!</h2>
                    <p className="text-xl">Your final score is <span className="font-bold">{finalScore}</span>.</p>
                    <p className="text-lg mt-2">You've earned <span className="font-bold text-yellow-accent">{Math.max(0, finalScore) * 10}</span> eco-points!</p>
                    <button onClick={handleStartGame} className="mt-6 bg-brand-teal text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600 transition">
                        Play Again
                    </button>
                </Card>
                <MiniLeaderboard gameId="game-4" title="Top Strikers" />
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center">
            <Card className="w-full max-w-2xl mb-6">
                <div className="flex justify-between items-center font-bold text-xl">
                    <div>
                        <div className="text-green-primary">Score: {score}</div>
                        {streak > 1 && <div className="text-sm text-yellow-500 animate-pulse">Streak: {streak}x!</div>}
                    </div>
                    <div className="text-red-500">Time: {timeLeft}s</div>
                </div>
            </Card>
            <div className="w-full max-w-2xl p-4 bg-yellow-100 rounded-lg shadow-inner relative">
                <div className="grid grid-cols-3 gap-4">
                    {holes.map((item, index) => (
                        <div key={index} className="w-full h-32 bg-lime-800 rounded-full flex justify-center items-center overflow-hidden relative border-4 border-lime-900">
                             {item && (
                                <button
                                    onClick={() => handleItemClick(item, index)}
                                    className="text-6xl cursor-pointer absolute bottom-0 animate-fade-in-up focus:outline-none"
                                >
                                    {item.emoji}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
                {/* Floating Scores */}
                <div className="absolute inset-0 pointer-events-none">
                    {floatingScores.map(fs => (
                        <span 
                            key={fs.id}
                            className={`absolute font-bold text-3xl animate-float-up ${fs.value > 0 ? 'text-green-500' : 'text-red-500'}`}
                            style={{ top: `${fs.top}%`, left: `${fs.left}%` }}
                        >
                            {fs.value > 0 ? `+${fs.value}` : fs.value}
                        </span>
                    ))}
                </div>
            </div>
             <p className="mt-4 text-gray-600 italic">Click the hazards, avoid the helpers!</p>
        </div>
    );
};

export default EcoStrikeGame;
