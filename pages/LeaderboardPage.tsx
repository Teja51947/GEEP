
import React, { useState, useEffect } from 'react';
import * as api from '../services/apiService';
import { User } from '../types';
import Card from '../components/Card';

interface SchoolLeaderboard {
    name: string;
    points: number;
}

const LeaderboardPage: React.FC = () => {
    const [students, setStudents] = useState<User[]>([]);
    const [schools, setSchools] = useState<SchoolLeaderboard[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadLeaderboard = async () => {
            setLoading(true);
            const { students: studentData, schools: schoolData } = await api.fetchLeaderboard();
            setStudents(studentData);
            setSchools(schoolData);
            setLoading(false);
        };
        loadLeaderboard();
    }, []);

    if (loading) {
        return <div>Loading leaderboard...</div>;
    }

    const rankIcons = ['🥇', '🥈', '🥉'];

    return (
        <div>
            <h1 className="text-4xl font-bold text-center text-gray-dark mb-8">Leaderboard</h1>
            <div className="grid md:grid-cols-2 gap-8">
                <Card>
                    <h2 className="text-2xl font-bold text-center text-green-primary mb-4">Top Students</h2>
                    <ul className="space-y-3">
                        {students.map((student, index) => (
                            <li key={student.id} className="flex items-center justify-between p-3 bg-green-light rounded-lg">
                                <div className="flex items-center">
                                    <span className="text-xl font-bold w-10">{index < 3 ? rankIcons[index] : `${index + 1}.`}</span>
                                    <div>
                                        <p className="font-semibold text-gray-dark">{student.name}</p>
                                        <p className="text-sm text-gray-600">{student.schoolName}</p>
                                    </div>
                                </div>
                                <span className="font-bold text-yellow-accent">{student.points} pts</span>
                            </li>
                        ))}
                    </ul>
                </Card>
                 <Card>
                    <h2 className="text-2xl font-bold text-center text-green-primary mb-4">Top Schools</h2>
                    <ul className="space-y-3">
                        {schools.map((school, index) => (
                            <li key={school.name} className="flex items-center justify-between p-3 bg-green-light rounded-lg">
                               <div className="flex items-center">
                                    <span className="text-xl font-bold w-10">{index < 3 ? rankIcons[index] : `${index + 1}.`}</span>
                                    <p className="font-semibold text-gray-dark">{school.name}</p>
                                </div>
                                <span className="font-bold text-yellow-accent">{school.points} pts</span>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>
        </div>
    );
};

export default LeaderboardPage;
