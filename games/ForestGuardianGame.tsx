import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/apiService';
import { forestTrashItems } from '../services/mockData';
import { ForestItem } from '../types';
import Card from '../components/Card';
import MiniLeaderboard from '../components/MiniLeaderboard';

type GameState = 'intro' | 'playing' | 'finished';

const shuffleArray = (array: any[]) => {
  return [...array].sort(() => Math.random() - 0.5);
};

const ForestGuardianGame: React.FC = () => {
    const { user, updateUser } = useAuth();
    const [gameState, setGameState] = useState<GameState>('intro');
    const [trashItems, setTrashItems] = useState<ForestItem[]>([]);
    const [collectedItems, setCollectedItems] = useState<Set<string>>(new Set());
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [finalScore, setFinalScore] = useState(0);

    const handleStartGame = () => {
        setTrashItems(shuffleArray(forestTrashItems));
        setCollectedItems(new Set());
        setScore(0);
        setTimeLeft(60);
        setGameState('playing');
    };
    
    const handleGameOver = useCallback(async () => {
        setFinalScore(score);
        setGameState('finished');
        if (user && score > 0) {
            const updatedUser = await api.submitForestGuardianScore(user.id, score);
            updateUser(updatedUser);
        }
    }, [user, score, updateUser]);

    useEffect(() => {
        if (gameState === 'playing' && timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (gameState === 'playing' && timeLeft === 0) {
            handleGameOver();
        }
    }, [gameState, timeLeft, handleGameOver]);

    useEffect(() => {
        if (gameState === 'playing' && collectedItems.size === trashItems.length && trashItems.length > 0) {
            handleGameOver();
        }
    }, [collectedItems, trashItems, gameState, handleGameOver]);

    const handleCollectItem = (itemId: string) => {
        if (collectedItems.has(itemId)) return;
        
        setCollectedItems(prev => new Set(prev).add(itemId));
        setScore(prev => prev + 1);
    };

    if (gameState === 'intro') {
        return (
            <Card className="text-center animate-fade-in-up">
                <h1 className="text-4xl font-bold text-green-primary mb-4">Forest Guardian 🌳</h1>
                <p className="text-lg text-gray-600 mb-6">A peaceful forest has been polluted! Click on all the trash items to clean it up before time runs out. Be a hero for nature!</p>
                <button onClick={handleStartGame} className="bg-yellow-accent text-gray-dark font-bold py-3 px-8 rounded-full text-lg hover:bg-yellow-500 transition">
                    Start Cleaning!
                </button>
            </Card>
        );
    }
    
    if (gameState === 'finished') {
        const allCleaned = collectedItems.size === trashItems.length;
        return (
             <div className="grid md:grid-cols-2 gap-8">
                <Card className="text-center animate-fade-in-up">
                    <h2 className="text-3xl font-bold mb-4">{allCleaned ? 'Forest Restored!' : 'Time\'s Up!'}</h2>
                    <p className="text-xl">You collected <span className="font-bold">{finalScore}</span> out of {trashItems.length} items.</p>
                    <p className="text-lg mt-2">You've earned <span className="font-bold text-yellow-accent">{finalScore * 10}</span> eco-points!</p>
                    <button onClick={handleStartGame} className="mt-6 bg-brand-teal text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600 transition">
                        Play Again
                    </button>
                </Card>
                 <MiniLeaderboard gameId="game-3" title="Top Guardians" />
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center">
            <Card className="w-full max-w-4xl mb-6">
                 <div className="flex justify-between items-center font-bold text-xl">
                    <div className="text-green-primary">Collected: {score} / {trashItems.length}</div>
                    <div className="text-red-500">Time: {timeLeft}s</div>
                </div>
            </Card>
            <div className="w-full max-w-4xl h-[500px] rounded-lg relative overflow-hidden bg-green-200 border-4 border-green-primary shadow-inner"
                style={{
                    transform: 'perspective(1000px) rotateX(25deg) rotateZ(-10deg) scale(0.9)',
                    transformStyle: 'preserve-3d',
                }}>
                {/* Background elements */}
                <div className="absolute w-2/3 h-1/4 bg-blue-300 rounded-full" style={{ top: '30%', left: '-10%', transform: 'rotate(-20deg)' }}></div>
                <div className="absolute text-6xl" style={{ top: '10%', left: '10%' }}>🌳</div>
                <div className="absolute text-5xl" style={{ top: '60%', left: '5%' }}>🌲</div>
                <div className="absolute text-6xl" style={{ top: '20%', left: '80%' }}>🌲</div>
                <div className="absolute text-5xl" style={{ top: '75%', left: '50%' }}>🌳</div>
                <div className="absolute text-6xl" style={{ top: '5%', left: '45%' }}>🌲</div>
                 <div className="absolute text-5xl" style={{ top: '55%', left: '90%' }}>🌳</div>

                {/* Trash items */}
                {trashItems.map(item => (
                    <button 
                        key={item.id}
                        onClick={() => handleCollectItem(item.id)}
                        className={`absolute text-4xl transform transition-all duration-300 hover:scale-125 focus:outline-none 
                            ${collectedItems.has(item.id) ? 'opacity-0 scale-50' : 'opacity-100'}`}
                        style={{ top: item.top, left: item.left }}
                    >
                        {item.emoji}
                    </button>
                ))}
            </div>
             <p className="mt-8 text-gray-600 italic">Click the trash items to clean the forest!</p>
        </div>
    );
};

export default ForestGuardianGame;