import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/apiService';
import { Challenge, TaskSubmission, TaskSubmissionStatus, Badge } from '../types';
import Card from '../components/Card';

const SubmitTaskModal: React.FC<{ challenge: Challenge; onClose: () => void; onSubmitted: () => void }> = ({ challenge, onClose, onSubmitted }) => {
    const { user } = useAuth();
    const [notes, setNotes] = useState('');
    const [photo, setPhoto] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setPhoto(e.target.files[0]);
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!photo || !user) return;
        setSubmitting(true);

        const reader = new FileReader();
        reader.readAsDataURL(photo);
        reader.onload = async () => {
             const photoUrl = reader.result as string;
             await api.submitTask({
                 userId: user.id,
                 challengeId: challenge.id,
                 photoUrl,
                 notes
             });
            setSubmitting(false);
            onSubmitted();
            onClose();
        };
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <Card className="w-full max-w-lg animate-fade-in-up">
                <h3 className="text-2xl font-bold mb-4">Submit for: {challenge.title}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Upload Photo</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-100 file:text-green-primary hover:file:bg-green-200" required/>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2">Notes</label>
                        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-teal" placeholder="Any comments about your submission?"></textarea>
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="text-gray-600 font-medium px-4 py-2 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button type="submit" disabled={submitting || !photo} className="bg-brand-teal text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition disabled:bg-gray-400">
                            {submitting ? 'Submitting...' : 'Submit Task'}
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

const getStatusBadgeClass = (status: TaskSubmissionStatus) => {
    switch (status) {
        case TaskSubmissionStatus.Approved:
            return 'bg-green-100 text-green-800';
        case TaskSubmissionStatus.Pending:
            return 'bg-yellow-100 text-yellow-800';
        case TaskSubmissionStatus.Rejected:
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const TaskHistory: React.FC<{ submissions: TaskSubmission[] }> = ({ submissions }) => {
    return (
        <Card>
            <h3 className="text-2xl font-bold mb-4">My Task History</h3>
            {submissions.length === 0 ? (
                <p>You haven't submitted any tasks yet.</p>
            ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {submissions.map(submission => (
                        <div key={submission.id} className="p-3 border-l-4 border-brand-teal rounded-r-lg flex justify-between items-center bg-white/50">
                            <div>
                                <p className="font-bold text-gray-dark">{submission.challengeTitle}</p>
                                <p className="text-sm text-gray-500">Submitted on: {new Date(submission.submittedAt).toLocaleDateString()}</p>
                            </div>
                            <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getStatusBadgeClass(submission.status)}`}>
                                {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};


const StudentDashboard: React.FC = () => {
  const { user, streakCount } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [allBadges, setAllBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [challengesData, submissionsData, badgesData] = await Promise.all([
      api.fetchChallenges(),
      api.fetchUserSubmissions(user.id),
      api.fetchBadges()
    ]);
    setChallenges(challengesData);
    setSubmissions(submissionsData.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()));
    setAllBadges(badgesData);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading || !user) {
    return <div className="flex justify-center items-center h-screen">Loading dashboard...</div>;
  }
  
  const nextBadge = allBadges.find(b => b.criteria > user.points) || allBadges[allBadges.length - 1];
  const progress = nextBadge ? Math.min((user.points / nextBadge.criteria) * 100, 100) : 100;

  return (
    <div>
        <h1 className="text-4xl font-extrabold text-gray-dark mb-2">Hello, {user.name}! 👋</h1>
        <p className="text-lg text-gray-600 mb-8">Welcome back. Let's make a difference today!</p>

        <div className="grid lg:grid-cols-3 gap-8 mb-8">
            <div className="lg:col-span-1 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                    <Card className="text-center">
                        <h2 className="text-xl font-bold mb-2">Eco-Points</h2>
                        <p className="text-5xl font-extrabold text-yellow-accent">{user.points}</p>
                    </Card>
                    <Card className="text-center">
                        <h2 className="text-xl font-bold mb-2">Daily Streak</h2>
                        <p className="text-5xl font-extrabold text-orange-500">{streakCount} 🔥</p>
                    </Card>
                </div>
                <Card>
                     <h2 className="text-xl font-bold mb-3">Your Progress</h2>
                    <div className="flex justify-between items-center mb-1 text-sm">
                        <span className="font-semibold text-gray-600">Next Badge: {nextBadge.title}</span>
                         <span className="font-bold text-brand-teal">{nextBadge.criteria} pts</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                        <div className="bg-gradient-to-r from-brand-lime to-brand-teal h-4 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>
                </Card>
                <TaskHistory submissions={submissions} />
            </div>
            
            <div className="lg:col-span-2">
                 <h2 className="text-3xl font-bold text-gray-dark mb-4">Available Challenges</h2>
                 <div className="grid md:grid-cols-2 gap-6">
                    {challenges.map(challenge => (
                    <Card key={challenge.id} className="flex flex-col hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                        <h3 className="text-xl font-bold text-gray-dark">{challenge.title}</h3>
                        <div className="my-2 flex flex-wrap gap-2">
                            {challenge.tags.map(tag => (
                                <span key={tag} className="bg-green-light text-green-primary text-xs font-semibold px-2.5 py-0.5 rounded-full">{tag}</span>
                            ))}
                        </div>
                        <p className="text-gray-600 flex-grow mt-2 text-sm">{challenge.description}</p>
                        <div className="mt-4 pt-4 border-t border-white/50 flex justify-between items-center">
                        <span className="font-bold text-yellow-accent text-lg">{challenge.points} Points</span>
                        <button onClick={() => setSelectedChallenge(challenge)} className="bg-brand-teal text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition">
                            Submit Task
                        </button>
                        </div>
                    </Card>
                    ))}
                </div>
            </div>
        </div>

      {selectedChallenge && (
        <SubmitTaskModal 
            challenge={selectedChallenge} 
            onClose={() => setSelectedChallenge(null)}
            onSubmitted={() => {
                alert('Task submitted successfully! Your points will update after teacher approval.');
                loadData();
            }}
        />
      )}
    </div>
  );
};

export default StudentDashboard;