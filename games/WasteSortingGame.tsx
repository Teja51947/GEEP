import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/apiService';
import { wasteSortingItems } from '../services/mockData';
import { GameItem, BinType } from '../types';
import Card from '../components/Card';
import MiniLeaderboard from '../components/MiniLeaderboard';

type GameState = 'intro' | 'playing' | 'finished' | 'levelUp';
type Feedback = { type: 'correct' | 'incorrect'; bin: BinType } | null;

const shuffleArray = (array: any[]) => {
  return [...array].sort(() => Math.random() - 0.5);
};

const Bin: React.FC<{ type: BinType; onDrop: (e: React.DragEvent<HTMLDivElement>, bin: BinType) => void; feedback: Feedback }> = ({ type, onDrop, feedback }) => {
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    let bgColor = 'bg-gray-100';
    let borderColor = 'border-gray-300';
    let emoji = '';

    if (feedback && feedback.bin === type) {
        borderColor = feedback.type === 'correct' ? 'border-green-500' : 'border-red-500';
        bgColor = feedback.type === 'correct' ? 'bg-green-100' : 'bg-red-100';
    }

    switch(type) {
        case BinType.Compost: emoji = '🌿'; break;
        case BinType.Recycling: emoji = '♻️'; break;
        case BinType.Landfill: emoji = '🗑️'; break;
    }

    return (
        <div 
            onDrop={(e) => onDrop(e, type)}
            onDragOver={handleDragOver}
            className={`w-full p-4 border-4 border-dashed rounded-lg text-center transition-colors duration-300 ${borderColor} ${bgColor}`}
        >
            <span className="text-5xl">{emoji}</span>
            <p className="font-bold text-xl capitalize mt-2">{type}</p>
        </div>
    );
};

const WasteSortingGame: React.FC = () => {
    const { user, updateUser } = useAuth();
    const [gameState, setGameState] = useState<GameState>('intro');
    const [items, setItems] = useState<GameItem[]>([]);
    const [currentItemIndex, setCurrentItemIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [level, setLevel] = useState(1);
    const [itemsInLevel, setItemsInLevel] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [feedback, setFeedback] = useState<Feedback>(null);
    const [finalScore, setFinalScore] = useState(0);

    const ITEMS_PER_LEVEL = 5;

    const setupLevel = useCallback((newLevel: number) => {
        const levelItems = wasteSortingItems.filter(item => item.level === newLevel);
        setItems(shuffleArray(levelItems));
        setCurrentItemIndex(0);
        setItemsInLevel(0);
        setLevel(newLevel);
        setTimeLeft(60 - (newLevel - 1) * 5); // Time decreases slightly each level
    }, []);

    const handleStartGame = useCallback(() => {
        setScore(0);
        setupLevel(1);
        setGameState('playing');
    }, [setupLevel]);

    const handleGameOver = useCallback(async () => {
        setFinalScore(score);
        setGameState('finished');
        if (user && score > 0) {
            const updatedUser = await api.submitWasteSortingScore(user.id, score);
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
    
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, itemId: string) => {
        e.dataTransfer.setData('itemId', itemId);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, bin: BinType) => {
        e.preventDefault();
        const itemId = e.dataTransfer.getData('itemId');
        const item = items.find(i => i.id === itemId);

        if (!item || feedback) return;

        const isCorrect = item.correctBin === bin;
        if (isCorrect) {
            setScore(prev => prev + 1);
        }
        setFeedback({ type: isCorrect ? 'correct' : 'incorrect', bin });
        

        setTimeout(() => {
            setItemsInLevel(prev => prev + 1);
            if (itemsInLevel + 1 >= ITEMS_PER_LEVEL) {
                 if (level < 3) { // Assuming max level is 3
                    setGameState('levelUp');
                    setTimeout(() => {
                        setupLevel(level + 1);
                        setGameState('playing');
                    }, 2000);
                 } else {
                    handleGameOver();
                 }
            } else if (currentItemIndex < items.length - 1) {
                setCurrentItemIndex(prev => prev + 1);
            } else {
                 handleGameOver();
            }
            setFeedback(null);
        }, 800);
    };

    if (gameState === 'intro') {
        return (
            <Card className="text-center">
                <h1 className="text-4xl font-bold text-green-primary mb-4">Waste Sorting Challenge</h1>
                <p className="text-lg text-gray-600 mb-6">Drag and drop the items into the correct bins before the time runs out. Let's see how eco-savvy you are!</p>
                <button onClick={handleStartGame} className="bg-yellow-accent text-gray-dark font-bold py-3 px-8 rounded-full text-lg hover:bg-yellow-500 transition">
                    Start Game!
                </button>
            </Card>
        );
    }
    
    if (gameState === 'finished') {
        return (
            <div className="grid md:grid-cols-2 gap-8">
                <Card className="text-center md:col-span-1">
                    <h2 className="text-3xl font-bold mb-4">Game Over!</h2>
                    <p className="text-xl">You correctly sorted <span className="font-bold">{finalScore}</span> items.</p>
                    <p className="text-lg mt-2">You've earned <span className="font-bold text-yellow-accent">{finalScore * 5}</span> eco-points!</p>
                    <button onClick={handleStartGame} className="mt-6 bg-green-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-secondary transition">
                        Play Again
                    </button>
                </Card>
                <MiniLeaderboard gameId="game-1" title="Top Sorters" />
            </div>
        );
    }

    if (gameState === 'levelUp') {
        return (
            <Card className="text-center">
                <h2 className="text-3xl font-bold mb-4 animate-pulse">Level {level} Complete!</h2>
                <p className="text-xl">Get ready for Level {level + 1}!</p>
            </Card>
        );
    }

    const currentItem = items[currentItemIndex];

    return (
        <div className="flex flex-col items-center">
            <Card className="w-full max-w-4xl mb-6">
                <div className="flex justify-between items-center font-bold text-xl">
                    <div className="text-blue-600">Level: {level}</div>
                    <div className="text-green-primary">Score: {score}</div>
                    <div className="text-red-500">Time: {timeLeft}s</div>
                </div>
            </Card>

            <div 
                key={currentItem.id} // Re-trigger animation on item change
                draggable="true" 
                onDragStart={(e) => handleDragStart(e, currentItem.id)}
                className="cursor-grab bg-white p-6 rounded-lg shadow-lg text-center mb-8 animate-fade-in"
            >
                <span className="text-7xl">{currentItem.emoji}</span>
                <p className="font-bold text-2xl mt-2">{currentItem.name}</p>
            </div>
            
            <div className="w-full max-w-4xl grid md:grid-cols-3 gap-6">
                <Bin type={BinType.Compost} onDrop={handleDrop} feedback={feedback} />
                <Bin type={BinType.Recycling} onDrop={handleDrop} feedback={feedback} />
                <Bin type={BinType.Landfill} onDrop={handleDrop} feedback={feedback} />
            </div>
        </div>
    );
};

export default WasteSortingGame;