import React, { useState, useEffect, useCallback } from 'react';
import * as api from '../services/apiService';
import { User, Challenge, TaskSubmission, UserRole, Game, AuditLog } from '../types';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';

const StatCard: React.FC<{ title: string; value: number; icon: string }> = ({ title, value, icon }) => (
    <Card className="text-center">
        <div className="text-4xl mb-2">{icon}</div>
        <p className="text-3xl font-bold text-green-primary">{value}</p>
        <h3 className="text-lg text-gray-600 font-semibold">{title}</h3>
    </Card>
);

const UserFormModal: React.FC<{ userToEdit?: User | null; onSave: (user: User) => void; onClose: () => void }> = ({ userToEdit, onSave, onClose }) => {
    const { user: adminUser } = useAuth();
    const [name, setName] = useState(userToEdit?.name || '');
    const [email, setEmail] = useState(userToEdit?.email || '');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>(userToEdit?.role || UserRole.Student);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!adminUser) return;
        setIsSubmitting(true);
        if (userToEdit) {
            // Editing user
            const updatedUser = await api.adminUpdateUser(userToEdit.id, { name, email, role }, adminUser);
            onSave(updatedUser);
        } else {
            // Creating user
            const newUser = await api.adminCreateUser({ name, email, role, password }, adminUser);
            onSave(newUser);
        }
        setIsSubmitting(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <Card className="w-full max-w-lg animate-fade-in-up">
                <h3 className="text-2xl font-bold mb-4">{userToEdit ? 'Edit User' : 'Create User'}</h3>
                <form onSubmit={handleSubmit}>
                    {/* Form fields */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Name</label>
                        <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Email</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
                    </div>
                    {!userToEdit && <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Password</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required={!userToEdit} />
                    </div>}
                    <div className="mb-6">
                         <label className="block text-gray-700 font-bold mb-2">Role</label>
                         <select value={role} onChange={e => setRole(e.target.value as UserRole)} className="w-full px-3 py-2 border rounded-lg">
                            <option value={UserRole.Student}>Student</option>
                            <option value={UserRole.Teacher}>Teacher</option>
                            <option value={UserRole.Admin}>Admin</option>
                         </select>
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="text-gray-600">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="bg-brand-teal text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition disabled:bg-gray-400">
                            {isSubmitting ? 'Saving...' : 'Save User'}
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

const GameFormModal: React.FC<{ gameToEdit?: Game | null; onSave: (game: Game) => void; onClose: () => void }> = ({ gameToEdit, onSave, onClose }) => {
    const { user: adminUser } = useAuth();
    const [title, setTitle] = useState(gameToEdit?.title || '');
    const [description, setDescription] = useState(gameToEdit?.description || '');
    const [path, setPath] = useState(gameToEdit?.path || '');
    const [icon, setIcon] = useState(gameToEdit?.icon || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!adminUser) return;
        setIsSubmitting(true);
        if (gameToEdit) {
            const updatedGame = await api.adminUpdateGame(gameToEdit.id, { title, description, path, icon }, adminUser);
            onSave(updatedGame);
        } else {
            const newGame = await api.adminCreateGame({ title, description, path, icon }, adminUser);
            onSave(newGame);
        }
        setIsSubmitting(false);
        onClose();
    };

    return (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <Card className="w-full max-w-lg animate-fade-in-up">
                <h3 className="text-2xl font-bold mb-4">{gameToEdit ? 'Edit Game' : 'Create Game'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Title</label>
                        <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Description</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-lg" required />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Path (e.g., /games/new-game)</label>
                        <input type="text" value={path} onChange={e => setPath(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
                    </div>
                     <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Icon (Emoji)</label>
                        <input type="text" value={icon} onChange={e => setIcon(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="text-gray-600">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="bg-brand-teal text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition disabled:bg-gray-400">
                           {isSubmitting ? 'Saving...' : 'Save Game'}
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};


const AdminDashboard: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [users, setUsers] = useState<User[]>([]);
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
    const [games, setGames] = useState<Game[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);

    const [isUserModalOpen, setUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isGameModalOpen, setGameModalOpen] = useState(false);
    const [editingGame, setEditingGame] = useState<Game | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        const [usersData, challengesData, submissionsData, gamesData, logsData] = await Promise.all([
            api.fetchAllUsers(),
            api.fetchChallenges(),
            api.fetchAllSubmissions(),
            api.fetchGames(),
            api.fetchAuditLogs(),
        ]);
        setUsers(usersData);
        setChallenges(challengesData);
        setSubmissions(submissionsData);
        setGames(gamesData);
        setAuditLogs(logsData);
        setLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const refreshLogs = async () => {
        const logs = await api.fetchAuditLogs();
        setAuditLogs(logs);
    };

    const handleUserSave = (savedUser: User) => {
        if (users.find(u => u.id === savedUser.id)) {
            setUsers(users.map(u => u.id === savedUser.id ? savedUser : u));
        } else {
            setUsers([savedUser, ...users]);
        }
        refreshLogs();
    };
    
    const handleUserDelete = async (userId: string) => {
        if (user && user.id === userId) {
            alert("For security reasons, you cannot delete your own account.");
            return;
        }
        if (window.confirm('Are you sure you want to delete this user? This action is permanent.')) {
            if (!user) return;
            await api.adminDeleteUser(userId, user);
            setUsers(users.filter(u => u.id !== userId));
            refreshLogs();
        }
    };

    const handleGameSave = (savedGame: Game) => {
        if (games.find(g => g.id === savedGame.id)) {
            setGames(games.map(g => g.id === savedGame.id ? savedGame : g));
        } else {
            setGames([savedGame, ...games]);
        }
        refreshLogs();
    };

    const handleGameDelete = async (gameId: string) => {
        if (window.confirm('Are you sure you want to delete this game?')) {
            if (!user) return;
            await api.adminDeleteGame(gameId, user);
            setGames(games.filter(g => g.id !== gameId));
            refreshLogs();
        }
    };

    const handleDeleteChallenge = async (challengeId: string) => {
        if (window.confirm('Are you sure you want to delete this challenge? This action cannot be undone.')) {
            if (!user) return;
            await api.deleteChallenge(challengeId, user);
            setChallenges(prev => prev.filter(c => c.id !== challengeId));
            refreshLogs();
        }
    };

    if (loading || !user) return <div>Loading Admin Dashboard...</div>;

    const studentCount = users.filter(u => u.role === UserRole.Student).length;
    const teacherCount = users.filter(u => u.role === UserRole.Teacher).length;

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-dark mb-4">Admin Dashboard</h1>
            <p className="text-lg text-gray-600 mb-6">Welcome, {user.name}. Here's the platform overview.</p>

            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('overview')} className={`${activeTab === 'overview' ? 'border-brand-teal text-brand-teal' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Overview
                    </button>
                    <button onClick={() => setActiveTab('users')} className={`${activeTab === 'users' ? 'border-brand-teal text-brand-teal' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        User Management
                    </button>
                    <button onClick={() => setActiveTab('challenges')} className={`${activeTab === 'challenges' ? 'border-brand-teal text-brand-teal' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Challenge Management
                    </button>
                     <button onClick={() => setActiveTab('games')} className={`${activeTab === 'games' ? 'border-brand-teal text-brand-teal' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Game Management
                    </button>
                    <button onClick={() => setActiveTab('audit')} className={`${activeTab === 'audit' ? 'border-brand-teal text-brand-teal' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Audit Log
                    </button>
                </nav>
            </div>

            {activeTab === 'overview' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <StatCard title="Total Students" value={studentCount} icon="🎓" />
                    <StatCard title="Total Teachers" value={teacherCount} icon="🧑‍🏫" />
                    <StatCard title="Total Challenges" value={challenges.length} icon="🎯" />
                    <StatCard title="Total Submissions" value={submissions.length} icon="📤" />
                </div>
            )}
            
            {activeTab === 'users' && (
                 <Card>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold">All Users</h2>
                        <button onClick={() => { setEditingUser(null); setUserModalOpen(true); }} className="bg-brand-teal text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition">+ Create User</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {users.map(u => (
                                    <tr key={u.id}>
                                        <td className="py-4 px-6 whitespace-nowrap">{u.name}</td>
                                        <td className="py-4 px-6 whitespace-nowrap">{u.email}</td>
                                        <td className="py-4 px-6 whitespace-nowrap capitalize">{u.role}</td>
                                        <td className="py-4 px-6 whitespace-nowrap space-x-2">
                                            <button onClick={() => { setEditingUser(u); setUserModalOpen(true); }} className="text-blue-600 hover:text-blue-900 font-medium">Edit</button>
                                            <button onClick={() => handleUserDelete(u.id)} className="text-red-600 hover:text-red-900 font-medium">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {activeTab === 'challenges' && (
                 <Card>
                    <h2 className="text-2xl font-bold mb-4">All Challenges</h2>
                     <div className="space-y-4">
                        {challenges.map(challenge => (
                            <div key={challenge.id} className="p-4 border rounded-lg flex justify-between items-center bg-gray-50">
                                <div>
                                    <h3 className="font-bold text-lg">{challenge.title} - {challenge.points}pts</h3>
                                    <p className="text-sm text-gray-600">{challenge.description}</p>
                                </div>
                                <button onClick={() => handleDeleteChallenge(challenge.id)} className="bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600 transition">
                                    Delete
                                </button>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

             {activeTab === 'games' && (
                 <Card>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold">All Games</h2>
                        <button onClick={() => { setEditingGame(null); setGameModalOpen(true); }} className="bg-brand-teal text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition">+ Create Game</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                             <thead className="bg-gray-50">
                                <tr>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Icon</th>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Path</th>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                             <tbody className="divide-y divide-gray-200">
                                {games.map(g => (
                                    <tr key={g.id}>
                                        <td className="py-4 px-6 whitespace-nowrap text-2xl">{g.icon}</td>
                                        <td className="py-4 px-6 whitespace-nowrap font-medium">{g.title}</td>
                                        <td className="py-4 px-6 whitespace-nowrap font-mono">{g.path}</td>
                                        <td className="py-4 px-6 whitespace-nowrap space-x-2">
                                            <button onClick={() => { setEditingGame(g); setGameModalOpen(true); }} className="text-blue-600 hover:text-blue-900 font-medium">Edit</button>
                                            <button onClick={() => handleGameDelete(g.id)} className="text-red-600 hover:text-red-900 font-medium">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {activeTab === 'audit' && (
                <Card>
                    <h2 className="text-2xl font-bold mb-4">Administrator Audit Log</h2>
                    <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                        <table className="min-w-full bg-white">
                             <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Admin</th>
                                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                             <tbody className="divide-y divide-gray-200">
                                {auditLogs.map(log => (
                                    <tr key={log.id}>
                                        <td className="py-4 px-6 whitespace-nowrap text-sm text-gray-500">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td className="py-4 px-6 whitespace-nowrap font-medium">{log.adminName}</td>
                                        <td className="py-4 px-6 whitespace-nowrap">{log.action}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {isUserModalOpen && <UserFormModal userToEdit={editingUser} onSave={handleUserSave} onClose={() => setUserModalOpen(false)} />}
            {isGameModalOpen && <GameFormModal gameToEdit={editingGame} onSave={handleGameSave} onClose={() => setGameModalOpen(false)} />}
        </div>
    );
};

export default AdminDashboard;