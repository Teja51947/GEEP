import { 
    User, Challenge, TaskSubmission, Badge, Quiz, Game, GameScore, Notification,
    UserRole, TaskSubmissionStatus, GameConfigurations, AuditLog
} from '../types';
import { 
    users as mockUsers, 
    challenges as mockChallenges, 
    taskSubmissions as mockSubmissions, 
    badges as mockBadges, 
    quizzes as mockQuizzes,
    games as mockGames,
    gameScores as mockGameScores,
    notifications as mockNotifications,
    broadcasts as mockBroadcasts,
    auditLogs as mockAuditLogs,
    wasteSortingItems,
    quizSprintQuestions,
    forestTrashItems,
    updateUserPoints as mockUpdateUserPoints,
    updateSubmissionStatus as mockUpdateSubmissionStatus,
    addChallenge as mockAddChallenge,
    addTaskSubmission as mockAddTaskSubmission,
    addGameScore as mockAddGameScore,
    deleteChallenge as mockDeleteChallenge,
    addNotification as mockAddNotification,
    addQuiz as mockAddQuiz,
    updateUserProfile as mockUpdateUserProfile,
    updateUserPassword as mockUpdateUserPassword,
    addUser as mockAddUser,
    editUser as mockEditUser,
    removeUser as mockRemoveUser,
    addGame as mockAddGame,
    editGame as mockEditGame,
    removeGame as mockRemoveGame,
    addAuditLog as mockAddAuditLog,
    sendBroadcastNotification as mockSendBroadcastNotification,
    sendTeacherBroadcast as mockSendTeacherBroadcast,
    changeUserPassword as mockChangeUserPassword
} from './mockData';

// FIX: Made simulateDelay generic to preserve type information and fix type errors.
const simulateDelay = <T>(data: T, delay = 500): Promise<T> => 
  new Promise(resolve => setTimeout(() => resolve(data), delay));

// --- Auth ---
export const login = async (email: string, pass: string): Promise<{ token: string, user: User } | null> => {
  const existingUser = mockUsers.find(u => u.email === email);

  if (existingUser) {
    // User exists, check password
    if (existingUser.password === pass) {
      const { password, ...userWithoutPassword } = existingUser;
      return simulateDelay({ token: `mock-jwt-token-for-${existingUser.id}`, user: userWithoutPassword });
    }
    // Incorrect password
    return simulateDelay(null);
  } else {
    // User does not exist, create a new one automatically (for development)
    const newUser: User = {
        id: `user-${Date.now()}`,
        name: email.split('@')[0], // Generate a name from the email
        email,
        password: pass,
        role: UserRole.Student, // Default to Student
        schoolId: 'school-1',
        schoolName: 'Centurion University',
        points: 0,
        badges: [],
    };
    return signup(newUser.name, newUser.email, newUser.role, newUser.password);
  }
};

export const signup = async (name: string, email: string, role: UserRole, password: string): Promise<{ token: string, user: User } | null> => {
    if (!email.toLowerCase().endsWith('@cutmap.ac.in')) {
        return simulateDelay(null);
    }
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
        return null;
    }
    const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        password,
        role,
        schoolId: 'school-1', // Automatically assign to Centurion University
        schoolName: 'Centurion University',
        points: 0,
        badges: [],
    };
    mockAddUser(newUser);

    // Log the new user object so you can copy it to mockData.ts for permanent storage
    console.log('// New user created. Copy this object into the `users` array in mockData.ts:');
    console.log(JSON.stringify(newUser, null, 2) + ',');

    const { password: _, ...userWithoutPassword } = newUser;
    return simulateDelay({ token: `mock-jwt-token-for-${newUser.id}`, user: userWithoutPassword });
}

export const fetchMe = async (userId: string): Promise<User | null> => {
  const user = mockUsers.find(u => u.id === userId);
  if (user) {
    const { password, ...userWithoutPassword } = user;
    return simulateDelay(userWithoutPassword);
  }
  return simulateDelay(null);
};

export const updateProfile = async (userId: string, updates: { name: string; email: string; profilePicUrl?: string; }): Promise<User> => {
    const updatedUser = mockUpdateUserProfile(userId, updates);
    if (!updatedUser) throw new Error("User not found");
    const { password, ...userWithoutPassword } = updatedUser;
    return simulateDelay(userWithoutPassword);
};

export const resetPassword = async (email: string, newPassword: string): Promise<boolean> => {
    const success = mockUpdateUserPassword(email, newPassword);
    return simulateDelay(success);
};

export const changePassword = async (userId: string, oldPassword: string, newPassword: string): Promise<boolean> => {
    const success = mockChangeUserPassword(userId, oldPassword, newPassword);
    if (!success) {
        throw new Error("Incorrect current password.");
    }
    return simulateDelay(true);
};


// --- Challenges ---
export const fetchChallenges = async (): Promise<Challenge[]> => {
  return simulateDelay(mockChallenges);
};

export const createChallenge = async (challengeData: Omit<Challenge, 'id' | 'startDate'>): Promise<Challenge> => {
    const newChallenge: Challenge = {
        ...challengeData,
        id: `challenge-${Date.now()}`,
        startDate: new Date().toISOString(),
    };
    mockAddChallenge(newChallenge);
    return simulateDelay(newChallenge);
};

export const fetchChallengesByTeacher = async (teacherId: string): Promise<Challenge[]> => {
    const teacherChallenges = mockChallenges.filter(c => c.createdBy === teacherId);
    return simulateDelay(teacherChallenges);
};


// --- Task Submissions ---
export const submitTask = async (data: Omit<TaskSubmission, 'id' | 'submittedAt' | 'status' | 'userName' | 'challengeTitle'>): Promise<TaskSubmission> => {
    const user = await fetchMe(data.userId);
    const challenge = mockChallenges.find(c => c.id === data.challengeId);

    const newSubmission: TaskSubmission = {
        ...data,
        id: `sub-${Date.now()}`,
        submittedAt: new Date().toISOString(),
        status: TaskSubmissionStatus.Pending,
        userName: user?.name || 'Unknown User',
        challengeTitle: challenge?.title || 'Unknown Challenge'
    };
    mockAddTaskSubmission(newSubmission);
    // Notify teacher
    const teacher = mockUsers.find(u => u.role === UserRole.Teacher);
    if(teacher) {
        mockAddNotification({ userId: teacher.id, message: `${newSubmission.userName} submitted a task for "${newSubmission.challengeTitle}".`, read: false });
    }
    return simulateDelay(newSubmission);
};

export const fetchPendingSubmissions = async (): Promise<TaskSubmission[]> => {
  return simulateDelay(mockSubmissions.filter(s => s.status === TaskSubmissionStatus.Pending));
};

export const approveSubmission = async (submissionId: string): Promise<TaskSubmission> => {
  const submission = mockSubmissions.find(s => s.id === submissionId);
  if (!submission) throw new Error("Submission not found");

  const challenge = mockChallenges.find(c => c.id === submission.challengeId);
  if (!challenge) throw new Error("Challenge not found");

  const { newBadges } = mockUpdateUserPoints(submission.userId, challenge.points);
  mockUpdateSubmissionStatus(submissionId, TaskSubmissionStatus.Approved);
  
  mockAddNotification({ userId: submission.userId, message: `Your submission for "${submission.challengeTitle}" was approved!`, read: false, senderName: 'GreenVerse Bot', senderRole: UserRole.Admin });
  newBadges.forEach(badge => {
    mockAddNotification({ userId: submission.userId, message: `Congratulations! You've earned the "${badge.title}" badge! ${badge.icon}`, read: false, senderName: 'GreenVerse Bot', senderRole: UserRole.Admin });
  });

  const updatedSubmission = mockSubmissions.find(s => s.id === submissionId)!;
  return simulateDelay(updatedSubmission);
};

export const rejectSubmission = async (submissionId: string, feedback: string): Promise<TaskSubmission> => {
  const submission = mockSubmissions.find(s => s.id === submissionId);
  if (!submission) throw new Error("Submission not found");
  mockUpdateSubmissionStatus(submissionId, TaskSubmissionStatus.Rejected);

  mockAddNotification({ userId: submission.userId, message: `Your submission for "${submission.challengeTitle}" was rejected. Feedback: ${feedback}`, read: false, senderName: 'GreenVerse Bot', senderRole: UserRole.Admin });

  const updatedSubmission = mockSubmissions.find(s => s.id === submissionId)!;
  return simulateDelay(updatedSubmission);
};

export const fetchUserSubmissions = async (userId: string): Promise<TaskSubmission[]> => {
  const userSubmissions = mockSubmissions.filter(s => s.userId === userId);
  return simulateDelay(userSubmissions);
};

export const fetchSubmissionsForTeacher = async (teacherId: string): Promise<TaskSubmission[]> => {
    // For now, we assume a single school system, so a teacher can see all submissions.
    return simulateDelay(mockSubmissions);
};

// --- Leaderboard ---
export const fetchLeaderboard = async (): Promise<{ students: User[], schools: any[] }> => {
    const students = [...mockUsers]
        .filter(u => u.role === UserRole.Student)
        .sort((a, b) => b.points - a.points);
        
    const schoolPoints: { [key: string]: { name: string, points: number } } = {};
    mockUsers.filter(u => u.role === UserRole.Student).forEach(u => {
        if (!schoolPoints[u.schoolId]) {
            schoolPoints[u.schoolId] = { name: u.schoolName, points: 0 };
        }
        schoolPoints[u.schoolId].points += u.points;
    });

    const schools = Object.values(schoolPoints).sort((a,b) => b.points - a.points);
    return simulateDelay({ students, schools });
};


// --- Badges ---
export const fetchBadges = async (): Promise<Badge[]> => {
  return simulateDelay(mockBadges);
};


// --- Quiz ---
export const fetchDailyQuizDetails = async (): Promise<{ dailyQuiz: Quiz, nextDayTopic: string }> => {
    // Helper to shuffle an array
    const shuffleArray = (array: any[]) => {
        let currentIndex = array.length, randomIndex;
        while (currentIndex !== 0) {
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    };

    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    
    // Select one quiz for today and one for tomorrow
    const todayQuizIndex = dayOfYear % mockQuizzes.length;
    const tomorrowQuizIndex = (dayOfYear + 1) % mockQuizzes.length;
    const todaysTopicQuiz = mockQuizzes[todayQuizIndex];

    // Shuffle the questions for variety each time the quiz is taken (on a given day)
    const dailyQuestions = shuffleArray([...todaysTopicQuiz.questions]);
    
    const dailyQuiz: Quiz = { id: `daily-quiz-${dayOfYear}`, title: todaysTopicQuiz.title, questions: dailyQuestions };
    const nextDayTopic = mockQuizzes[tomorrowQuizIndex].title;
    return simulateDelay({ dailyQuiz, nextDayTopic });
};

export const fetchAllQuizzes = async (): Promise<Quiz[]> => {
    return simulateDelay(mockQuizzes);
}

export const fetchQuizById = async (quizId: string): Promise<Quiz | null> => {
    const quiz = mockQuizzes.find(q => q.id === quizId);
    return simulateDelay(quiz || null);
}

export const createQuiz = async (quizData: Omit<Quiz, 'id'>): Promise<Quiz> => {
    const newQuiz: Quiz = {
        ...quizData,
        id: `quiz-${Date.now()}`
    };
    mockAddQuiz(newQuiz);
    return simulateDelay(newQuiz);
}

export const submitQuizResult = async (userId: string, score: number, pointsPerCorrect: number): Promise<User> => {
    const { updatedUser, newBadges } = mockUpdateUserPoints(userId, score * pointsPerCorrect);
    newBadges.forEach(badge => {
        mockAddNotification({ userId: userId, message: `Congratulations! You've earned the "${badge.title}" badge! ${badge.icon}`, read: false, senderName: 'GreenVerse Bot', senderRole: UserRole.Admin });
    });
    return simulateDelay(updatedUser);
};

export const awardBonusPoints = async (userId: string, points: number): Promise<User> => {
    const { updatedUser } = mockUpdateUserPoints(userId, points);
    return simulateDelay(updatedUser);
};

// --- Games ---
export const fetchGames = async (): Promise<Game[]> => {
  return simulateDelay(mockGames);
};

export const fetchGameConfigurations = async (): Promise<GameConfigurations> => {
    return simulateDelay({
        wasteSorting: wasteSortingItems,
        ecoQuizSprint: quizSprintQuestions,
        forestGuardian: forestTrashItems,
    });
};

export const fetchTopScoresForGame = async (gameId: string): Promise<GameScore[]> => {
    const scores = mockGameScores
        .filter(s => s.gameId === gameId)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
    return simulateDelay(scores);
};

const handleGameScoreSubmission = (userId: string, gameId: string, score: number, pointsPerUnit: number): User => {
    const { updatedUser, newBadges } = mockUpdateUserPoints(userId, score * pointsPerUnit);
    
    const user = mockUsers.find(u => u.id === userId)!;
    const newScore: GameScore = {
        userId,
        userName: user.name,
        gameId,
        score,
        timestamp: Date.now()
    };
    mockAddGameScore(newScore);

    const topScores = mockGameScores
        .filter(s => s.gameId === gameId)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

    if (topScores.some(s => s.userId === userId && s.timestamp === newScore.timestamp)) {
        const teacher = mockUsers.find(u => u.role === UserRole.Teacher);
        const game = mockGames.find(g => g.id === gameId);
        if(teacher && game) {
            mockAddNotification({ userId: teacher.id, message: `${user.name} just got a high score in ${game.title}!`, read: false });
        }
    }
    
    newBadges.forEach(badge => {
        mockAddNotification({ userId: userId, message: `Congratulations! You've earned the "${badge.title}" badge! ${badge.icon}`, read: false, senderName: 'GreenVerse Bot', senderRole: UserRole.Admin });
    });

    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword as User;
}

export const submitWasteSortingScore = async (userId: string, score: number): Promise<User> => {
    const updatedUser = handleGameScoreSubmission(userId, 'game-1', score, 5);
    return simulateDelay(updatedUser);
};

export const submitQuizSprintScore = async (userId: string, score: number): Promise<User> => {
    const updatedUser = handleGameScoreSubmission(userId, 'game-2', score, 8);
    return simulateDelay(updatedUser);
};

export const submitForestGuardianScore = async (userId: string, score: number): Promise<User> => {
    const updatedUser = handleGameScoreSubmission(userId, 'game-3', score, 10);
    return simulateDelay(updatedUser);
};

export const submitEcoStrikeScore = async (userId: string, score: number): Promise<User> => {
    const updatedUser = handleGameScoreSubmission(userId, 'game-4', score, 10);
    return simulateDelay(updatedUser);
};


// --- Notifications ---
export const fetchUserNotifications = async (userId: string): Promise<Notification[]> => {
    const userNotifications = mockNotifications.filter(n => n.userId === userId);
    return simulateDelay(userNotifications);
};

export const fetchBroadcastHistory = async (): Promise<Notification[]> => {
    return simulateDelay(mockBroadcasts);
};

export const markNotificationsAsRead = async (userId: string, notificationIds: string[]): Promise<boolean> => {
    mockNotifications.forEach(n => {
        if (n.userId === userId && notificationIds.includes(n.id)) {
            n.read = true;
        }
    });
    return simulateDelay(true);
};


// --- Admin ---
export const fetchAllUsers = async (): Promise<User[]> => {
    return simulateDelay(mockUsers.map(({ password, ...user }) => user)); // Exclude passwords
};

export const fetchAllSubmissions = async (): Promise<TaskSubmission[]> => {
    return simulateDelay(mockSubmissions);
};

export const deleteChallenge = async (challengeId: string, admin: User): Promise<boolean> => {
    const challenge = mockChallenges.find(c => c.id === challengeId);
    if (challenge) {
        mockAddAuditLog(admin.id, admin.name, `Deleted challenge '${challenge.title}'`);
    }
    mockDeleteChallenge(challengeId);
    return simulateDelay(true);
};

export const adminCreateUser = async (userData: Omit<User, 'id' | 'schoolId' | 'schoolName' | 'points' | 'badges'>, admin: User): Promise<User> => {
    const newUser: User = {
        ...userData,
        id: `user-${Date.now()}`,
        schoolId: 'school-1',
        schoolName: 'Centurion University',
        points: 0,
        badges: [],
    };
    mockAddUser(newUser);
    mockAddAuditLog(admin.id, admin.name, `Created new user '${newUser.name}' (${newUser.role})`);
    const { password, ...userWithoutPassword } = newUser;
    return simulateDelay(userWithoutPassword);
};

export const adminUpdateUser = async (userId: string, userData: Partial<Omit<User, 'id' | 'password'>>, admin: User): Promise<User> => {
    const originalUser = mockUsers.find(u => u.id === userId)!;
    const updatedUser = { ...originalUser, ...userData };
    mockEditUser(updatedUser);

    const changes = Object.keys(userData).filter(key => userData[key as keyof typeof userData] !== originalUser[key as keyof typeof originalUser]);
    if (changes.length > 0) {
       mockAddAuditLog(admin.id, admin.name, `Updated user '${originalUser.name}': changed ${changes.join(', ')}.`);
    }

    const { password, ...userWithoutPassword } = updatedUser;
    return simulateDelay(userWithoutPassword);
};

export const adminDeleteUser = async (userId: string, admin: User): Promise<boolean> => {
    const userToDelete = mockUsers.find(u => u.id === userId);
    if (userToDelete) {
        mockAddAuditLog(admin.id, admin.name, `Deleted user '${userToDelete.name}' (${userToDelete.email})`);
    }
    mockRemoveUser(userId);
    return simulateDelay(true);
};

export const adminCreateGame = async (gameData: Omit<Game, 'id'>, admin: User): Promise<Game> => {
    const newGame: Game = { ...gameData, id: `game-${Date.now()}` };
    mockAddGame(newGame);
    mockAddAuditLog(admin.id, admin.name, `Created new game '${newGame.title}'`);
    return simulateDelay(newGame);
};

export const adminUpdateGame = async (gameId: string, gameData: Partial<Omit<Game, 'id'>>, admin: User): Promise<Game> => {
    const game = mockGames.find(g => g.id === gameId)!;
    const updatedGame = { ...game, ...gameData };
    mockEditGame(updatedGame);
    mockAddAuditLog(admin.id, admin.name, `Updated game '${game.title}'`);
    return simulateDelay(updatedGame);
};

export const adminDeleteGame = async (gameId: string, admin: User): Promise<boolean> => {
    const game = mockGames.find(g => g.id === gameId);
     if (game) {
        mockAddAuditLog(admin.id, admin.name, `Deleted game '${game.title}'`);
    }
    mockRemoveGame(gameId);
    return simulateDelay(true);
};

export const fetchAuditLogs = async (): Promise<AuditLog[]> => {
    return simulateDelay(mockAuditLogs);
};

export const sendBroadcastNotification = async (sender: User, message: string, role: UserRole): Promise<boolean> => {
    mockSendBroadcastNotification(sender, message, role);
    return simulateDelay(true);
};

export const sendTeacherBroadcast = async (teacherId: string, message: string): Promise<boolean> => {
    mockSendTeacherBroadcast(teacherId, message);
    return simulateDelay(true);
};