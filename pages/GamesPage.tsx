import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../services/apiService';
import { Game } from '../types';
import Card from '../components/Card';

const GameCard: React.FC<{ game: Game }> = ({ game }) => (
    <Link to={game.path} className="block group">
        <Card className="text-center h-full flex flex-col justify-between transform group-hover:scale-105 group-hover:shadow-2xl transition-transform duration-300">
            <div>
                <div className="text-6xl mb-4 transition-transform duration-300 group-hover:scale-110">{game.icon}</div>
                <h3 className="text-2xl font-bold text-gray-dark mb-2">{game.title}</h3>
                <p className="text-gray-600">{game.description}</p>
            </div>
            <div className="mt-6">
                <span className="bg-brand-teal text-white font-bold py-2 px-6 rounded-lg group-hover:bg-teal-600 transition-colors">
                    Play Now
                </span>
            </div>
        </Card>
    </Link>
);


const GamesPage: React.FC = () => {
    const [games, setGames] = useState<Game[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadGames = async () => {
            setLoading(true);
            const gamesData = await api.fetchGames();
            setGames(gamesData);
            setLoading(false);
        };
        loadGames();
    }, []);

    if(loading) {
        return <div>Loading games...</div>;
    }

    return (
        <div>
            <h1 className="text-4xl font-bold text-center text-gray-dark mb-8">Choose a Game</h1>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {games.map(game => (
                    <GameCard key={game.id} game={game} />
                ))}
            </div>
        </div>
    );
};

export default GamesPage;