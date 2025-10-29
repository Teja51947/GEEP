import React, { useState, useEffect } from 'react';
import * as api from '../services/apiService';
import { GameScore } from '../types';
import Card from './Card';

interface MiniLeaderboardProps {
  gameId: string;
  title: string;
}

const MiniLeaderboard: React.FC<MiniLeaderboardProps> = ({ gameId, title }) => {
    const [scores, setScores] = useState<GameScore[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadScores = async () => {
            setLoading(true);
            const topScores = await api.fetchTopScoresForGame(gameId);
            setScores(topScores);
            setLoading(false);
        };
        loadScores();
    }, [gameId]);
    
    const rankIcons = ['🥇', '🥈', '🥉'];

    return (
        <Card>
            <h3 className="text-2xl font-bold text-center text-brand-teal mb-4">{title}</h3>
            {loading ? (
                <p>Loading scores...</p>
            ) : scores.length === 0 ? (
                <p className="text-center text-gray-500">No scores yet. Be the first!</p>
            ) : (
                <ul className="space-y-3">
                    {scores.map((score, index) => (
                        <li key={`${score.userId}-${score.timestamp}`} className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                            <div className="flex items-center">
                                <span className="text-xl font-bold w-10">{index < 3 ? rankIcons[index] : `${index + 1}.`}</span>
                                <p className="font-semibold text-gray-dark">{score.userName}</p>
                            </div>
                            <span className="font-bold text-yellow-accent">{score.score} pts</span>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
};

export default MiniLeaderboard;
