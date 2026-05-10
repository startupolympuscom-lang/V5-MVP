export type UserRole = 'Startup Founder' | 'Mentor' | 'Investor' | 'SOI Staff' | 'Service Provider';

export interface User {
  id: number;
  email: string;
  role: UserRole;
  name: string;
  bio?: string;
  country?: string;
  startupName?: string;
  avatar?: string;
  isVerified?: number;
  status: 'waitlist' | 'approved' | 'rejected';
  badge?: string;
  pendingBadge?: string;
  isActive: number;
  isPaymentExempt: number;
  subscriptionStatus: 'active' | 'inactive';
  subscriptionId?: string;
  subscriptionPlan?: 'monthly' | 'yearly';
  subscriptionExpiresAt?: string;
  hasCompletedOnboarding?: number;
  linkedinUrl?: string;
  websiteUrl?: string;
  phoneNumber?: string;
  startupRole?: string;
}

export interface Post {
  id: number;
  userId: number;
  userName: string;
  userRole: string;
  userBadge?: string;
  userAvatar?: string;
  isVerified?: number;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  hashtags?: string;
  createdAt: string;
  likesCount: number;
  userReaction?: string;
  reactions?: { type: string; userId: number; userName: string; userAvatar?: string }[];
  isLiked?: number;
}

export interface Startup {
  id: number;
  name: string;
  website?: string;
  yearFounded?: string;
  location?: string;
  sector?: string;
  product?: string;
  description?: string;
  logo?: string;
  createdAt: string;
  members?: {
    id: number;
    name: string;
    avatar?: string;
    badge?: string;
    platformRole: string;
    startupRole: string;
  }[];
}

export interface MCQQuestion {
  question: string;
  options: string[];
  correctIndex?: number;
}

export interface Module {
  id: number;
  courseId: number;
  title: string;
  description: string;
  content: string;
  submissionRequirement?: string;
  type: 'learning' | 'deliverable' | 'assessment' | 'evaluation';
  orderIndex: number;
  videoUrl?: string;
  youtubeUrl?: string;
  mcqData?: MCQQuestion[];
  status?: 'completed' | 'pending_review' | 'rejected' | 'locked' | 'available';
  submissionText?: string;
  submissionFile?: string;
  feedback?: string;
  grade?: number;
  isLocked?: boolean;
  submissionId?: number;
  comments?: any[];
  allSubmissions?: any[];
}

export interface Course {
  id: number;
  mentorId: number;
  mentorName: string;
  title: string;
  description: string;
  content: string;
  modules?: Module[];
  progress?: number; // Percentage
  moduleCount?: number;
  completedModuleCount?: number;
  isEnrolled?: boolean | number;
}

export interface Submission {
  id: number;
  courseId: number;
  moduleId?: number;
  courseTitle: string;
  moduleTitle?: string;
  founderId: number;
  founderName: string;
  founderCountry?: string;
  startupName?: string;
  content: string;
  submissionFile?: string;
  status: 'pending' | 'validated' | 'rejected';
  feedback?: string;
  feedbackFile?: string;
  grade?: number;
  comments?: any[];
  groupMembers?: string[];
}

export interface ProviderService {
  id: number;
  providerId: number;
  name: string;
  description: string;
  price: number;
}

export interface Opportunity {
  id: number;
  title: string;
  description: string;
  content?: string;
  deadline: string;
  thumbnail?: string;
  formUrl?: string;
  websiteUrl?: string;
  country?: string;
}

export interface LegalItem {
  id: number;
  country: string;
  title: string;
  description: string;
  type: string;
  thumbnail?: string;
  documentUrl?: string;
}

export interface Mentor {
  id: number;
  userId: number;
  name: string;
  bio: string;
  avatar?: string;
  bookingLink: string;
  rating?: number;
  reviewCount?: number;
  badge?: string;
  country?: string;
}

export interface Investor {
  id: number;
  name: string;
  type: string;
  description: string;
  platformUrl: string;
  thumbnail?: string;
  country?: string;
}

export interface InvestorLead {
  id: number;
  founderId: number;
  name: string;
  company: string;
  email: string;
  status: 'leads' | 'first_meeting' | 'due_diligence' | 'committed';
  notes?: string;
  followUpDate?: string;
  comments?: string;
  createdAt: string;
}

export interface Product {
  id: number;
  founderId: number;
  name: string;
  description?: string;
  price?: number;
  createdAt: string;
}

export interface SalesLead {
  id: number;
  founderId: number;
  productId?: number;
  productName?: string;
  name: string;
  company: string;
  email: string;
  status: 'lead' | 'contacted' | 'proposal' | 'closed_won' | 'closed_lost';
  notes?: string;
  followUpDate?: string;
  comments?: string;
  createdAt: string;
}

export interface Service {
  id: number;
  name: string;
}

export interface Company {
  id: number;
  serviceId: number;
  providerId?: number;
  name: string;
  description: string;
  price: number;
  thumbnail?: string;
  country: string;
}

export interface ToolboxDocument {
  id: number;
  title: string;
  description: string;
  documentUrl: string;
  createdAt: string;
}

export interface ServiceRequest {
  id: number;
  providerId: number;
  founderId: number;
  founderName: string;
  serviceName: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  createdAt: string;
}

export interface Group {
  id: number;
  name: string;
  description: string;
  thumbnail?: string;
  creatorId: number;
  creatorName: string;
  memberCount: number;
  membershipStatus?: 'member' | 'pending' | 'rejected' | 'none';
  level?: number;
  exp?: number;
}

export interface StrideSprint {
  id: number;
  groupId: number;
  userId: number;
  userName: string;
  userAvatar?: string;
  win1: string;
  win2: string;
  win3: string;
  status1: number;
  status2: number;
  status3: number;
  weekNumber: number;
  year: number;
  createdAt: string;
}

export interface StrideMilestone {
  id: number;
  groupId: number;
  title: string;
  description: string;
  date: string;
  type: 'launch' | 'funding' | 'hire' | 'other';
}

export interface StrideCircle {
  id: number;
  groupId: number;
  name: string;
  description: string;
  creatorId: number;
  memberCount: number;
  isMember: boolean | number;
}

export interface StridePlaybook {
  id: number;
  groupId: number;
  title: string;
  content: string;
  category: string;
  authorId: number;
  authorName: string;
  updatedAt: string;
}

export interface StrideOfficeHour {
  id: number;
  groupId: number;
  mentorId: number;
  mentorName: string;
  mentorAvatar?: string;
  title: string;
  startTime: string;
  duration: number;
  meetingUrl: string;
  status: 'scheduled' | 'live' | 'ended';
}

export interface GroupMember {
  id: number;
  name: string;
  avatar?: string;
  role: string;
  isAdmin: number;
  status: 'member' | 'pending';
  badge?: string;
  streakCount?: number;
  lastActivityDate?: string;
  totalPoints?: number;
}

export interface BrandKit {
  id: number;
  groupId: number;
  logos: { name: string; url: string }[];
  colors: { name: string; hex: string }[];
  fonts: { name: string; family: string; url?: string }[];
}

export interface Wallet {
  id: number;
  userId: number;
  balance: number;
  referenceNumber: string;
}

export interface Transaction {
  id: number;
  fromWalletId?: number;
  toWalletId?: number;
  fromUserName?: string;
  toUserName?: string;
  amount: number;
  type: 'transfer' | 'topup' | 'purchase';
  description: string;
  createdAt: string;
}

export interface Project {
  id: number;
  groupId: number;
  name: string;
  description: string;
  status: 'active' | 'completed';
  createdAt: string;
}

export interface Task {
  id: number;
  projectId: number;
  title: string;
  description: string;
  assignedTo?: number;
  assignedToName?: string;
  status: 'todo' | 'in_progress' | 'done';
  startDate?: string;
  endDate?: string;
  priority: 'low' | 'medium' | 'high';
  comments?: TaskComment[];
  createdBy: number;
}

export interface TaskComment {
  id: number;
  taskId: number;
  userId: number;
  userName: string;
  userAvatar?: string;
  content: string;
  attachments?: { name: string; url: string }[];
  createdAt: string;
}

export interface Notification {
  id: number;
  userId: number;
  type: 'message' | 'connection_request' | 'event' | 'update' | 'group_request';
  title: string;
  content: string;
  link?: string;
  isRead: number;
  createdAt: string;
}

export interface Event {
  id: number;
  creatorId: number;
  creatorName: string;
  title: string;
  description: string;
  type: 'event' | 'workshop';
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  maxParticipants?: number;
  participantCount: number;
  status: 'active' | 'cancelled';
  userRegistrationStatus?: 'pending' | 'accepted' | 'rejected';
  country?: string;
  createdAt: string;
}

export interface BusinessModelCanvas {
  id: number;
  groupId: number;
  keyPartners: string;
  keyActivities: string;
  keyResources: string;
  valuePropositions: string;
  customerRelationships: string;
  channels: string;
  customerSegments: string;
  costStructure: string;
  revenueStreams: string;
  updatedAt: string;
}

export interface CapTableEntry {
  id: number;
  groupId: number;
  shareholderName: string;
  role: 'Founder' | 'Investor' | 'Employee' | 'Advisor' | 'Option Pool';
  shares: number;
  investmentAmount?: number;
  dateIssued: string;
}

export interface EventRegistration {
  id: number;
  eventId: number;
  userId: number;
  userName: string;
  userEmail: string;
  userRole: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface ConciergeRequest {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userRole: string;
  area: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  status: 'pending' | 'in_progress' | 'done' | 'cancelled';
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}
