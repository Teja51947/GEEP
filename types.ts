export enum UserRole {
  Student = 'student',
  Teacher = 'teacher',
  Admin = 'admin',
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  schoolId: string;
  schoolName:string;
  points: number;
  badges: Badge[];
  profilePicUrl?: string;
}

export interface School {
  id: string;
  name: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  points: number;
  tags: string[];
  createdBy: string;
  startDate: string;
  endDate: string;
}

export enum TaskSubmissionStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
}

export interface TaskSubmission {
  id: string;
  userId: string;
  userName: string;
  challengeId: string;
  challengeTitle: string;
  photoUrl: string;
  notes: string;
  status: TaskSubmissionStatus;
  submittedAt: string;
  feedback?: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  criteria: number; // Points required
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
}

export interface Quiz {
  id: string;
  title: string;
  questions: QuizQuestion[];
}

// --- Games ---

export interface Game {
    id: string;
    title: string;
    description: string;
    path: string;
    icon: string;
}

export interface GameScore {
    userId: string;
    userName: string;
    gameId: string;
    score: number;
    timestamp: number;
}

export enum BinType {
    Compost = 'compost',
    Recycling = 'recycling',
    Landfill = 'landfill',
}

export interface GameItem {
    id: string;
    name: string;
    emoji: string;
    correctBin: BinType;
    level: number;
}

export interface QuizSprintQuestion {
    id: string;
    text: string;
    options: string[];
    correctAnswer: string;
}

export interface ForestItem {
  id: string;
  name: string;
  emoji: string;
  top: string; // CSS top position
  left: string; // CSS left position
}

export enum EcoStrikeItemType {
    Hazard = 'hazard',
    Helper = 'helper',
}

export interface EcoStrikeItem {
    id: string;
    name: string;
    emoji: string;
    type: EcoStrikeItemType;
}

export interface GameConfigurations {
    wasteSorting: GameItem[];
    ecoQuizSprint: QuizSprintQuestion[];
    forestGuardian: ForestItem[];
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  read: boolean;
  timestamp: string;
  senderName?: string;
  senderRole?: UserRole;
  targetRole?: UserRole; // The role the broadcast was sent to
}

export interface AuditLog {
    id: string;
    adminId: string;
    adminName: string;
    action: string;
    timestamp: string;
}