export type View = 'home' | 'jobs' | 'create' | 'groups' | 'messages' | 'timepay';
export type AccountType = 'worker' | 'employer';
export type PostType = 'community' | 'hiring' | 'gig';
export type Shift = 'day' | 'night' | 'flexible';
export type EmploymentType = 'full-time' | 'part-time' | 'temporary' | 'permanent';

export interface Profile {
  id: string;
  accountType: AccountType;
  name: string;
  avatarUrl?: string | null;
  location: string;
  bio: string;
  skills: string[];
  experience: string;
  interests: string[];
  resumeUrl?: string | null;
  contactEmail?: string | null;
}

export interface Group {
  id: string;
  name: string;
  category: string;
  location: string;
  description: string;
  memberCount: number;
}

export interface Comment {
  id: string;
  postId: string;
  authorName: string;
  authorAvatarUrl?: string | null;
  body: string;
  createdAt: string;
}

export interface Post {
  id: string;
  authorProfileId?: string | null;
  groupId?: string | null;
  postType: PostType;
  body: string;
  imageUrl?: string | null;
  likesCount: number;
  createdAt: string;
  author?: Profile;
  group?: Group;
  comments: Comment[];
}

export interface Job {
  id: string;
  employerProfileId?: string | null;
  title: string;
  companyName: string;
  payLabel: string;
  location: string;
  hoursLabel: string;
  shift: Shift;
  employmentType: EmploymentType;
  industry: string;
  experienceRequired: string;
  description: string;
  requirements: string[];
  applicationMethod: string;
  createdAt: string;
  employer?: Profile;
}

export interface Conversation {
  id: string;
  participantName: string;
  participantRole: string;
  participantAvatarUrl?: string | null;
  lastMessage: string;
  lastMessageAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderName: string;
  body: string;
  createdAt: string;
}

export interface JobFilters {
  location: string;
  industry: string;
  employmentType: string;
  shift: string;
  experience: string;
}
