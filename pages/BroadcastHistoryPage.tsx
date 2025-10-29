import React, { useState, useEffect } from 'react';
import * as api from '../services/apiService';
import { Notification, UserRole } from '../types';
import Card from '../components/Card';

const BroadcastHistoryPage: React.FC = () => {
    const [broadcasts, setBroadcasts] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBroadcasts = async () => {
            setLoading(true);
            try {
                const allBroadcasts = await api.fetchBroadcastHistory();
                setBroadcasts(allBroadcasts);
            } catch (error) {
                console.error("Failed to fetch broadcast history", error);
            } finally {
                setLoading(false);
            }
        };

        fetchBroadcasts();
    }, []);

    if (loading) {
        return <div className="text-center p-8">Loading broadcast history...</div>;
    }

    const getRoleBadgeClass = (role?: UserRole) => {
        switch (role) {
            case UserRole.Admin: return 'bg-purple-100 text-purple-800';
            case UserRole.Teacher: return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div>
            <h1 className="text-4xl font-bold text-gray-dark mb-8">Broadcast History</h1>
            {broadcasts.length === 0 ? (
                <Card><p>No broadcast announcements have been sent yet.</p></Card>
            ) : (
                <div className="space-y-4">
                    {broadcasts.map(broadcast => (
                        <Card key={broadcast.id}>
                            <p className="text-gray-800 mb-3">{broadcast.message}</p>
                            <div className="flex justify-end items-center gap-3 text-xs border-t pt-3 mt-3">
                                <span className={`font-semibold px-2 py-0.5 rounded-full ${getRoleBadgeClass(broadcast.senderRole)}`}>{broadcast.senderName}</span>
                                <span className="text-gray-500">{new Date(broadcast.timestamp).toLocaleString()}</span>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BroadcastHistoryPage;