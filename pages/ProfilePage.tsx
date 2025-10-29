import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import * as api from '../services/apiService';
import { Badge, Challenge, TaskSubmission, TaskSubmissionStatus, User, UserRole } from '../types';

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

const EditProfileModal: React.FC<{ user: User; onClose: () => void; onSaved: (updatedUser: User) => void }> = ({ user, onClose, onSaved }) => {
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(user.profilePicUrl || null);
    const [submitting, setSubmitting] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [error, setError] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        
        let profilePicUrl = user.profilePicUrl;

        if (photo) {
            const getBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result as string);
                reader.onerror = error => reject(error);
            });
            profilePicUrl = await getBase64(photo);
        }

        try {
            // Handle password change if new password is provided
            if (newPassword) {
                if (newPassword !== confirmNewPassword) {
                    throw new Error("New passwords do not match.");
                }
                if (!currentPassword) {
                    throw new Error("Current password is required to set a new one.");
                }
                await api.changePassword(user.id, currentPassword, newPassword);
            }

            // Handle profile details update if they have changed
            if (name !== user.name || email !== user.email || photo) {
                const updatedUser = await api.updateProfile(user.id, { name, email, profilePicUrl });
                onSaved(updatedUser);
            }

            alert("Profile updated successfully!");
            onClose();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            console.error("Failed to update profile", errorMessage);
            setError(errorMessage);
            // Do not close modal on error
        } finally {
            setSubmitting(false);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <Card className="w-full max-w-lg animate-fade-in-up flex flex-col max-h-[90vh]">
                <h3 className="text-2xl font-bold mb-4 flex-shrink-0">Edit Profile</h3>
                <div className="overflow-y-auto pr-2 flex-grow">
                    <form onSubmit={handleSubmit} id="edit-profile-form">
                        {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-center">{error}</p>}
                        <div className="flex flex-col items-center mb-6">
                            <label htmlFor="profilePicInput" className="cursor-pointer">
                                {photoPreview ? (
                                    <img src={photoPreview} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg" />
                                ) : (
                                    <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center text-4xl text-gray-500">
                                        {name.charAt(0)}
                                    </div>
                                )}
                                <input id="profilePicInput" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                            </label>
                            <p className="text-sm text-gray-500 mt-2">Click image to change</p>
                        </div>
                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2">Full Name</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-teal" required />
                        </div>
                        <div className="mb-6">
                            <label className="block text-gray-700 font-bold mb-2">Email</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-teal" required />
                        </div>

                        <hr className="my-6" />
                        <h4 className="text-xl font-bold mb-4 text-gray-800">Change Password</h4>
                        <p className="text-sm text-gray-500 mb-4">Leave these fields blank to keep your current password.</p>

                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2">Current Password</label>
                            <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-teal" />
                        </div>
                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2">New Password</label>
                            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-teal" />
                        </div>
                        <div className="mb-6">
                            <label className="block text-gray-700 font-bold mb-2">Confirm New Password</label>
                            <input type="password" value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-teal" />
                        </div>
                    </form>
                </div>
                <div className="flex justify-end gap-4 mt-6 flex-shrink-0">
                    <button type="button" onClick={onClose} className="text-gray-600 font-medium px-4 py-2 rounded-lg hover:bg-gray-200">Cancel</button>
                    <button type="submit" form="edit-profile-form" disabled={submitting} className="bg-brand-teal text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition disabled:bg-gray-400">
                        {submitting ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </Card>
        </div>
    );
};


const TaskHistory: React.FC<{ submissions: TaskSubmission[] }> = ({ submissions }) => {
    return (
        <Card>
            <h3 className="text-2xl font-bold mb-4">My Task History</h3>
            {submissions.length === 0 ? (
                <p>You haven't submitted any tasks yet.</p>
            ) : (
                <div className="space-y-4">
                    {submissions.map(submission => (
                        <div key={submission.id} className="p-4 border rounded-lg flex flex-col sm:flex-row sm:justify-between sm:items-center bg-gray-50">
                            <div>
                                <p className="font-bold text-gray-dark">{submission.challengeTitle}</p>
                                <p className="text-sm text-gray-500">Submitted on: {new Date(submission.submittedAt).toLocaleDateString()}</p>
                                {submission.status === TaskSubmissionStatus.Rejected && submission.feedback && (
                                    <div className="mt-2 p-2 bg-red-50 border-l-4 border-red-400 text-red-700">
                                        <p className="font-semibold text-sm">Feedback:</p>
                                        <p className="text-sm">"{submission.feedback}"</p>
                                    </div>
                                )}
                            </div>
                            <span className={`mt-2 sm:mt-0 px-3 py-1 text-sm font-semibold rounded-full ${getStatusBadgeClass(submission.status)}`}>
                                {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};

const SubmissionsHistory: React.FC<{ submissions: TaskSubmission[] }> = ({ submissions }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredSubmissions = submissions.filter(submission =>
        submission.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.challengeTitle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold">Submissions History</h3>
                <div className="w-full sm:w-1/3">
                    <input
                        type="text"
                        placeholder="Search by student or challenge..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
                    />
                </div>
            </div>
            {submissions.length === 0 ? (
                <p>No submissions have been reviewed yet.</p>
            ) : filteredSubmissions.length === 0 ? (
                <p>No submissions match your search term.</p>
            ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {filteredSubmissions.map(submission => (
                        <div key={submission.id} className="p-3 border-l-4 border-gray-300 rounded-r-lg flex justify-between items-center bg-white/50">
                            <div>
                                <p className="font-bold text-gray-dark">{submission.challengeTitle}</p>
                                <p className="text-sm text-gray-500">Submitted by: {submission.userName} on {new Date(submission.submittedAt).toLocaleDateString()}</p>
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

const TeacherOverview: React.FC<{ challenges: Challenge[], pendingSubmissions: TaskSubmission[] }> = ({ challenges, pendingSubmissions }) => (
    <Card>
        <h3 className="text-2xl font-bold mb-4">Teacher Overview</h3>
        <div className="grid md:grid-cols-2 gap-8">
            <div>
                <h4 className="text-xl font-bold mb-3">At a Glance</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-yellow-light p-4 rounded-lg text-center">
                        <p className="text-4xl font-extrabold text-yellow-accent">{pendingSubmissions.length}</p>
                        <p className="font-semibold text-gray-700">Pending Submissions</p>
                    </div>
                     <div className="bg-green-light p-4 rounded-lg text-center">
                        <p className="text-4xl font-extrabold text-green-primary">{challenges.length}</p>
                        <p className="font-semibold text-gray-700">Challenges Created</p>
                    </div>
                </div>
            </div>
            <div>
                <h4 className="text-xl font-bold mb-3">Recent Pending Submissions</h4>
                {pendingSubmissions.length > 0 ? pendingSubmissions.slice(0, 3).map(sub => (
                     <div key={sub.id} className="p-3 mb-2 border-l-4 border-yellow-accent rounded-r-lg bg-white/50"><p className="font-semibold">{sub.userName}</p><p className="text-sm text-gray-600">submitted for "{sub.challengeTitle}"</p></div>
                )) : <p className="text-gray-600">No pending submissions to review. Great job!</p>}
            </div>
        </div>
    </Card>
);

const TeacherBroadcastMessage: React.FC = () => {
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [feedback, setFeedback] = useState('');
    const { user } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim() || !user) {
            setFeedback('Message cannot be empty.');
            return;
        }
        setIsSending(true);
        setFeedback('');
        try {
            await api.sendTeacherBroadcast(user.id, message);
            setFeedback('Broadcast sent successfully to your students!');
            setMessage('');
        } catch (error) {
            setFeedback('Failed to send broadcast. Please try again.');
        } finally {
            setIsSending(false);
            setTimeout(() => setFeedback(''), 4000);
        }
    };

    return (
        <Card>
            <h3 className="text-2xl font-bold mb-4">Broadcast to My Students</h3>
            <form onSubmit={handleSubmit}>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-teal" placeholder="Type your announcement here..."></textarea>
                <button type="submit" disabled={isSending} className="mt-4 w-full bg-green-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-green-secondary transition disabled:bg-gray-400">{isSending ? 'Sending...' : 'Send Broadcast'}</button>
                {feedback && <p className={`text-center mt-3 text-sm ${feedback.includes('Failed') ? 'text-red-600' : 'text-green-700'}`}>{feedback}</p>}
            </form>
        </Card>
    );
};

const AdminBroadcastMessage: React.FC = () => {
    const [message, setMessage] = useState('');
    const [targetRole, setTargetRole] = useState<UserRole>(UserRole.Student);
    const [isSending, setIsSending] = useState(false);
    const { user } = useAuth();
    const [feedback, setFeedback] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) {
            setFeedback('Message cannot be empty.');
            return;
        }
        setIsSending(true);
        setFeedback('');
        try {
            if (user) await api.sendBroadcastNotification(user, message, targetRole);
            setFeedback(`Broadcast sent successfully to all ${targetRole}s!`);
            setMessage('');
        } catch (error) {
            setFeedback('Failed to send broadcast. Please try again.');
        } finally {
            setIsSending(false);
            setTimeout(() => setFeedback(''), 4000);
        }
    };

    return (
        <Card>
            <h3 className="text-2xl font-bold mb-4">Broadcast Announcement</h3>
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block text-gray-700 font-bold mb-2">Send to:</label>
                    <div className="flex gap-x-6">
                        <label className="flex items-center cursor-pointer">
                            <input
                                type="radio"
                                name="role"
                                value={UserRole.Student}
                                checked={targetRole === UserRole.Student}
                                onChange={() => setTargetRole(UserRole.Student)}
                                className="h-4 w-4 text-brand-teal border-gray-300 focus:ring-brand-teal"
                            />
                            <span className="ml-2 text-gray-700">All Students</span>
                        </label>
                        <label className="flex items-center cursor-pointer">
                            <input
                                type="radio"
                                name="role"
                                value={UserRole.Teacher}
                                checked={targetRole === UserRole.Teacher}
                                onChange={() => setTargetRole(UserRole.Teacher)}
                                className="h-4 w-4 text-brand-teal border-gray-300 focus:ring-brand-teal"
                            />
                            <span className="ml-2 text-gray-700">All Teachers</span>
                        </label>
                    </div>
                </div>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-teal" placeholder="Type your announcement here..."></textarea>
                <button type="submit" disabled={isSending} className="mt-4 w-full bg-green-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-green-secondary transition disabled:bg-gray-400">{isSending ? 'Sending...' : 'Send Broadcast'}</button>
                {feedback && <p className={`text-center mt-3 text-sm ${feedback.includes('Failed') ? 'text-red-600' : 'text-green-700'}`}>{feedback}</p>}
            </form>
        </Card>
    );
};

const ProfilePage: React.FC = () => {
    const { user, updateUser } = useAuth();
    const [allBadges, setAllBadges] = useState<Badge[]>([]);
    const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
    const [pendingSubmissions, setPendingSubmissions] = useState<TaskSubmission[]>([]);
    const [historicalSubmissions, setHistoricalSubmissions] = useState<TaskSubmission[]>([]);
    const [createdChallenges, setCreatedChallenges] = useState<Challenge[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setEditModalOpen] = useState(false);


    useEffect(() => {
        if (!user) return;

        const isStudent = user.role === UserRole.Student;
        const isTeacher = user.role === UserRole.Teacher;
        const isAdmin = user.role === UserRole.Admin;
        setLoading(true);

        const loadData = async () => {
            if (isStudent) {
                const [badgesData, submissionsData] = await Promise.all([
                    api.fetchBadges(),
                    api.fetchUserSubmissions(user.id)
                ]);
                setAllBadges(badgesData);
                setSubmissions(submissionsData.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()));
            } else if (isTeacher) {
                const [teacherChallenges, teacherSubmissions] = await Promise.all([
                    api.fetchChallengesByTeacher(user.id),
                    api.fetchSubmissionsForTeacher(user.id)
                ]);
                setCreatedChallenges(teacherChallenges);
                setPendingSubmissions(teacherSubmissions.filter(s => s.status === TaskSubmissionStatus.Pending));
                setHistoricalSubmissions(teacherSubmissions.filter(s => s.status !== TaskSubmissionStatus.Pending).sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()));
            } else if (isAdmin) {
                // No data to fetch for admin profile page currently
            }
            setLoading(false);
        };

        loadData();
    }, [user]);


    if (loading || !user) {
        return <div>Loading profile...</div>;
    }
    
    const handleProfileUpdate = (updatedUser: User) => {
        updateUser(updatedUser);
    };

    const userBadgeIds = new Set(user.badges.map(b => b.id));
    const isStudent = user.role === UserRole.Student;
    const isTeacher = user.role === UserRole.Teacher;
    const isAdmin = user.role === UserRole.Admin;

    return (
        <div>
            <h1 className="text-4xl font-bold text-gray-dark mb-8">My Profile</h1>

            <Card className="mb-8 relative">
                <button 
                    onClick={() => setEditModalOpen(true)}
                    className="absolute top-4 right-4 bg-white/70 text-gray-700 px-4 py-2 rounded-full text-sm font-semibold hover:bg-white transition-all backdrop-blur-sm"
                >
                    ✏️ Edit Profile
                </button>
                <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                    {user.profilePicUrl ? (
                        <img src={user.profilePicUrl} alt={user.name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
                    ) : (
                        <div className="w-24 h-24 bg-green-primary text-white flex items-center justify-center rounded-full text-4xl font-bold">
                            {user.name.charAt(0)}
                        </div>
                    )}
                    <div className="text-center sm:text-left">
                        <h2 className="text-3xl font-bold">{user.name}</h2>
                        <p className="text-gray-600">{user.email}</p>
                        <p className="text-gray-600">{user.schoolName}</p>
                        {isStudent && (
                            <p className="mt-2 text-2xl font-bold text-yellow-accent">{user.points} Eco-Points</p>
                        )}
                    </div>
                </div>
            </Card>

            {isStudent && (
                <>
                    <Card className="mb-8">
                        <h3 className="text-2xl font-bold mb-4">My Badges</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                            {allBadges.map(badge => (
                                <div key={badge.id} className={`text-center p-4 rounded-lg ${userBadgeIds.has(badge.id) ? 'bg-green-light' : 'bg-gray-200 filter grayscale'}`}>
                                   <div className="text-6xl">{badge.icon}</div>
                                   <h4 className="font-bold mt-2">{badge.title}</h4>
                                   <p className="text-sm text-gray-600">{badge.description}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                    <TaskHistory submissions={submissions} />
                </>
            )}

            {isTeacher && (
                <div className="space-y-8">
                    <TeacherOverview challenges={createdChallenges} pendingSubmissions={pendingSubmissions} />
                    <TeacherBroadcastMessage />
                    <SubmissionsHistory submissions={historicalSubmissions} />
                </div>
            )}

            {isAdmin && (
                <AdminBroadcastMessage />
            )}

            {isEditModalOpen && user && (
                <EditProfileModal 
                    user={user} 
                    onClose={() => setEditModalOpen(false)} 
                    onSaved={handleProfileUpdate}
                />
            )}
        </div>
    );
};

export default ProfilePage;