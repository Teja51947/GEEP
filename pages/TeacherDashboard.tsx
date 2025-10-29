
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import * as api from '../services/apiService';
import { Challenge, GameConfigurations, TaskSubmission, TaskSubmissionStatus } from '../types';
import Card from '../components/Card';

const CreateChallengeModal: React.FC<{ onClose: () => void; onCreated: (newChallenge: Challenge) => void }> = ({ onClose, onCreated }) => {
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [points, setPoints] = useState(50);
    const [tags, setTags] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setSubmitting(true);
        
        const newChallenge = await api.createChallenge({
            title,
            description,
            points,
            tags: tags.split(',').map(t => t.trim()),
            createdBy: user.id,
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
        
        setSubmitting(false);
        onCreated(newChallenge);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <Card className="w-full max-w-lg">
                <h3 className="text-2xl font-bold mb-4">Create New Challenge</h3>
                <form onSubmit={handleSubmit}>
                    {/* Form fields */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Title</label>
                        <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Description</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-lg" required></textarea>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Points</label>
                        <input type="number" value={points} onChange={e => setPoints(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg" required />
                    </div>
                     <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Tags (comma-separated)</label>
                        <input type="text" value={tags} onChange={e => setTags(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g. Home, Waste Management"/>
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="text-gray-600">Cancel</button>
                        <button type="submit" disabled={submitting} className="bg-green-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-green-secondary transition disabled:bg-gray-400">
                            {submitting ? 'Creating...' : 'Create Challenge'}
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

const RejectionModal: React.FC<{
    submission: TaskSubmission;
    onClose: () => void;
    onConfirm: (submissionId: string, feedback: string) => Promise<void>;
}> = ({ submission, onClose, onConfirm }) => {
    const [feedback, setFeedback] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!feedback.trim()) {
            alert('Please provide feedback for rejection.');
            return;
        }
        setIsSubmitting(true);
        await onConfirm(submission.id, feedback);
        setIsSubmitting(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <Card className="w-full max-w-lg animate-fade-in-up">
                <h3 className="text-2xl font-bold mb-4">Reject Submission for "{submission.challengeTitle}"</h3>
                <p className="mb-4 text-gray-600">Please provide feedback for {submission.userName} explaining why the submission is being rejected.</p>
                <textarea
                    value={feedback}
                    onChange={e => setFeedback(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="e.g., The photo is unclear, please upload a better one."
                    required
                />
                <div className="flex justify-end gap-4 mt-6">
                    <button type="button" onClick={onClose} className="text-gray-600 font-medium px-4 py-2 rounded-lg hover:bg-gray-200">Cancel</button>
                    <button onClick={handleSubmit} disabled={isSubmitting} className="bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition disabled:bg-gray-400">
                        {isSubmitting ? 'Rejecting...' : 'Confirm Rejection'}
                    </button>
                </div>
            </Card>
        </div>
    );
};

const TeacherDashboard: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('submissions');
    const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [gameConfigs, setGameConfigs] = useState<GameConfigurations | null>(null);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const [rejectionTarget, setRejectionTarget] = useState<TaskSubmission | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        if (!user) return;
        const [subs, chals, configs] = await Promise.all([
            api.fetchPendingSubmissions(),
            api.fetchChallengesByTeacher(user.id),
            api.fetchGameConfigurations(),
        ]);
        setSubmissions(subs);
        setChallenges(chals);
        setGameConfigs(configs);
        setLoading(false);
    }, [user]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleApprove = async (submissionId: string) => {
        await api.approveSubmission(submissionId);
        setSubmissions(submissions.filter(s => s.id !== submissionId));
    };

    const handleReject = async (submissionId: string, feedback: string) => {
        await api.rejectSubmission(submissionId, feedback);
        setSubmissions(submissions.filter(s => s.id !== submissionId));
        setRejectionTarget(null);
    };
    
    const onChallengeCreated = (newChallenge: Challenge) => {
        setChallenges(prev => [newChallenge, ...prev]);
    }

    if (loading || !user) return <div>Loading dashboard...</div>;

    const wasteSortingLevels = gameConfigs ? [1, 2, 3].map(level => ({
        level,
        items: gameConfigs.wasteSorting.filter(item => item.level === level)
    })) : [];

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-dark mb-4">Teacher Dashboard</h1>

            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('submissions')} className={`${activeTab === 'submissions' ? 'border-green-primary text-green-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Review Submissions ({submissions.length})
                    </button>
                    <button onClick={() => setActiveTab('challenges')} className={`${activeTab === 'challenges' ? 'border-green-primary text-green-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Manage Challenges
                    </button>
                    <button onClick={() => setActiveTab('games')} className={`${activeTab === 'games' ? 'border-green-primary text-green-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Manage Games
                    </button>
                </nav>
            </div>
            
            {activeTab === 'submissions' && (
                <div>
                    <h2 className="text-2xl font-bold mb-4">Pending Submissions</h2>
                    {submissions.length === 0 ? <p>No pending submissions.</p> : (
                         <div className="space-y-4">
                            {submissions.map(sub => (
                                <Card key={sub.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                    <div className="md:col-span-1">
                                        <img src={sub.photoUrl} alt="Submission" className="rounded-lg w-full h-auto object-cover" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <p><strong>Student:</strong> {sub.userName}</p>
                                        <p><strong>Challenge:</strong> {sub.challengeTitle}</p>
                                        <p className="my-2 p-2 bg-gray-100 rounded"><em>"{sub.notes}"</em></p>
                                        <div className="flex gap-4 mt-4">
                                            <button onClick={() => handleApprove(sub.id)} className="bg-green-secondary text-white px-4 py-2 rounded-lg hover:bg-green-primary transition">Approve</button>
                                            <button onClick={() => setRejectionTarget(sub)} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition">Reject</button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'challenges' && (
                <div>
                     <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold">Your Challenges</h2>
                        <button onClick={() => setCreateModalOpen(true)} className="bg-green-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-green-secondary transition">
                            + Create Challenge
                        </button>
                    </div>
                    <div className="space-y-4">
                         {challenges.map(challenge => (
                            <Card key={challenge.id}>
                                <h3 className="font-bold">{challenge.title} - {challenge.points}pts</h3>
                                <p>{challenge.description}</p>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
            
            {activeTab === 'games' && (
                <div>
                    <h2 className="text-2xl font-bold mb-4">Game Configurations (Read-Only)</h2>
                    {!gameConfigs ? <p>Loading configurations...</p> : (
                        <div className="space-y-6">
                            <Card>
                                <h3 className="text-xl font-bold mb-3">Waste Sorting Challenge</h3>
                                {wasteSortingLevels.map(level => (
                                    <div key={level.level} className="mb-4">
                                        <h4 className="font-semibold text-lg mb-2 p-2 bg-green-100 rounded-md">Level {level.level}</h4>
                                        <ul className="list-disc list-inside space-y-1 pl-2">
                                            {level.items.map(item => (
                                                <li key={item.id}>{item.emoji} {item.name} &rarr; <span className="font-mono bg-gray-200 px-1 rounded capitalize">{item.correctBin}</span></li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </Card>

                             <Card>
                                <h3 className="text-xl font-bold mb-3">Eco-Quiz Sprint</h3>
                                <ul className="list-decimal list-inside space-y-2 max-h-96 overflow-y-auto pr-2">
                                    {gameConfigs.ecoQuizSprint.map(q => (
                                        <li key={q.id}>
                                            <span className="font-semibold">{q.text}</span>
                                            <span className="text-sm text-green-700 ml-2">(Answer: {q.correctAnswer})</span>
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                            
                             <Card>
                                <h3 className="text-xl font-bold mb-3">Forest Guardian</h3>
                                <p className="mb-2">The following items appear as trash in the forest scene:</p>
                                <div className="flex flex-wrap gap-2">
                                    {gameConfigs.forestGuardian.map(item => (
                                        <span key={item.id} className="bg-gray-200 text-gray-800 px-3 py-1 rounded-full">{item.emoji} {item.name}</span>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    )}
                </div>
            )}


            {isCreateModalOpen && <CreateChallengeModal onClose={() => setCreateModalOpen(false)} onCreated={onChallengeCreated}/>}

            {rejectionTarget && (
                <RejectionModal
                    submission={rejectionTarget}
                    onClose={() => setRejectionTarget(null)}
                    onConfirm={handleReject}
                />
            )}
        </div>
    );
};

export default TeacherDashboard;