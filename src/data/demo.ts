import type { Conversation, Group, Job, Message, Post, Profile } from '@/lib/types';

const ago = (minutes: number): string => new Date(Date.now() - minutes * 60 * 1000).toISOString();

export const demoProfiles: Profile[] = [
  {
    id: 'a9c941d5-2f1c-4b33-9d6a-111111111111',
    accountType: 'employer',
    name: 'Desert Shift Logistics',
    avatarUrl: '/00173323-85CB-472B-AA7D-0F897B3F6000.png',
    location: 'El Paso, TX',
    bio: 'Sample logistics team connecting dependable people with steady warehouse work.',
    skills: ['Warehouse', 'Inventory', 'Shipping'],
    experience: 'Growing team',
    interests: ['Hiring locally'],
    contactEmail: 'sample@trabajadoor.demo',
  },
  {
    id: 'a9c941d5-2f1c-4b33-9d6a-222222222222',
    accountType: 'worker',
    name: 'Maya Rodriguez',
    avatarUrl: '/9702F3C3-702A-4CA2-A245-A214BCF0BF73.png',
    location: 'El Paso, TX',
    bio: 'Sample worker profile for the Trabajadoor demo.',
    skills: ['Forklift', 'Inventory', 'Team lead'],
    experience: '4 years warehouse experience',
    interests: ['Day shift', 'Full-time'],
  },
  {
    id: 'a9c941d5-2f1c-4b33-9d6a-333333333333',
    accountType: 'employer',
    name: 'Mesa Verde Kitchens',
    avatarUrl: '/00173323-85CB-472B-AA7D-0F897B3F6000.png',
    location: 'El Paso, TX',
    bio: 'Sample hospitality employer profile.',
    skills: ['Hospitality', 'Training'],
    experience: 'Local restaurant group',
    interests: ['Service team'],
    contactEmail: 'sample@trabajadoor.demo',
  },
];

export const demoGroups: Group[] = [
  { id: 'b9c941d5-2f1c-4b33-9d6a-111111111111', name: 'El Paso Jobs', category: 'Local', location: 'El Paso, TX', description: 'Local leads, hiring events, and practical job-search support.', memberCount: 1284 },
  { id: 'b9c941d5-2f1c-4b33-9d6a-222222222222', name: 'Warehouse Workers', category: 'Industry', location: 'El Paso, TX', description: 'Tips, shift swaps, certifications, and warehouse opportunities.', memberCount: 846 },
  { id: 'b9c941d5-2f1c-4b33-9d6a-333333333333', name: 'Construction Crew', category: 'Industry', location: 'El Paso, TX', description: 'A space for tradespeople, site crews, and construction employers.', memberCount: 592 },
  { id: 'b9c941d5-2f1c-4b33-9d6a-444444444444', name: 'Restaurant Workers', category: 'Industry', location: 'El Paso, TX', description: 'Connect with local kitchen, service, and hospitality teams.', memberCount: 417 },
];

export const demoPosts: Post[] = [
  {
    id: 'c9c941d5-2f1c-4b33-9d6a-111111111111',
    authorProfileId: demoProfiles[0].id,
    groupId: demoGroups[1].id,
    postType: 'hiring',
    body: 'Sample opportunity: our warehouse team is building a reliable day-shift crew in east El Paso. Know someone who is ready for a steady next step?',
    imageUrl: 'https://images.pexels.com/photos/4487383/pexels-photo-4487383.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    likesCount: 34,
    createdAt: ago(120),
    author: demoProfiles[0],
    group: demoGroups[1],
    comments: [{ id: 'e9c941d5-2f1c-4b33-9d6a-111111111111', postId: 'c9c941d5-2f1c-4b33-9d6a-111111111111', authorName: 'Maya Rodriguez', authorAvatarUrl: demoProfiles[1].avatarUrl, body: 'This kind of schedule is exactly what many people in the group have been asking for.', createdAt: ago(60) }],
  },
  {
    id: 'c9c941d5-2f1c-4b33-9d6a-222222222222',
    authorProfileId: demoProfiles[1].id,
    groupId: demoGroups[0].id,
    postType: 'community',
    body: 'What is the best way to talk about transferable skills when applying outside your usual industry? Sharing what has worked for me.',
    likesCount: 18,
    createdAt: ago(300),
    author: demoProfiles[1],
    group: demoGroups[0],
    comments: [{ id: 'e9c941d5-2f1c-4b33-9d6a-222222222222', postId: 'c9c941d5-2f1c-4b33-9d6a-222222222222', authorName: 'Carlos M.', body: 'Lead with the result you created, then explain the skill behind it. It makes a big difference.', createdAt: ago(180) }],
  },
  {
    id: 'c9c941d5-2f1c-4b33-9d6a-333333333333',
    authorProfileId: demoProfiles[2].id,
    groupId: demoGroups[3].id,
    postType: 'gig',
    body: 'Sample quick gig: looking for a weekend prep cook to help with a private event. Clear schedule, paid at the end of the shift.',
    imageUrl: 'https://images.pexels.com/photos/13971183/pexels-photo-13971183.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    likesCount: 11,
    createdAt: ago(1440),
    author: demoProfiles[2],
    group: demoGroups[3],
    comments: [],
  },
];

export const demoJobs: Job[] = [
  { id: 'd9c941d5-2f1c-4b33-9d6a-111111111111', employerProfileId: demoProfiles[0].id, title: 'Warehouse Associate', companyName: 'Desert Shift Logistics', payLabel: '$18–$21 / hour', location: 'East El Paso', hoursLabel: 'Mon–Fri · 7:00 AM–3:30 PM', shift: 'day', employmentType: 'full-time', industry: 'Warehouse & logistics', experienceRequired: '1+ year preferred', description: 'Sample listing for demonstrating the Trabajadoor marketplace. Help receive, organize, and ship inventory with a supportive local crew.', requirements: ['Reliable transportation', 'Lift up to 50 lbs', 'Safety-first mindset'], applicationMethod: 'Message employer', createdAt: ago(180), employer: demoProfiles[0] },
  { id: 'd9c941d5-2f1c-4b33-9d6a-222222222222', employerProfileId: demoProfiles[2].id, title: 'Prep Cook', companyName: 'Mesa Verde Kitchens', payLabel: '$16–$19 / hour', location: 'Central El Paso', hoursLabel: 'Tue–Sat · 3:00 PM–10:00 PM', shift: 'night', employmentType: 'part-time', industry: 'Restaurant & hospitality', experienceRequired: 'No experience required', description: 'Sample restaurant role for the demo. Prep fresh ingredients, keep stations organized, and learn from an experienced kitchen team.', requirements: ['Food handler card within 30 days', 'Comfortable standing', 'Team player'], applicationMethod: 'Apply by message', createdAt: ago(480), employer: demoProfiles[2] },
  { id: 'd9c941d5-2f1c-4b33-9d6a-333333333333', employerProfileId: demoProfiles[0].id, title: 'Inventory Count Specialist', companyName: 'Desert Shift Logistics', payLabel: '$22 / hour', location: 'West El Paso', hoursLabel: 'Sat–Sun · 6:00 AM–2:00 PM', shift: 'day', employmentType: 'temporary', industry: 'Warehouse & logistics', experienceRequired: 'Detail-oriented', description: 'Sample weekend gig for validating the job filters. Count and reconcile inventory for a short-term seasonal project.', requirements: ['Basic math skills', 'Attention to detail', 'Weekend availability'], applicationMethod: 'Message employer', createdAt: ago(1440), employer: demoProfiles[0] },
];

export const demoConversations: Conversation[] = [
  { id: 'f9c941d5-2f1c-4b33-9d6a-111111111111', participantName: 'Desert Shift Logistics', participantRole: 'Employer', participantAvatarUrl: demoProfiles[0].avatarUrl, lastMessage: 'Thanks for reaching out. Are you available for a quick chat?', lastMessageAt: ago(18) },
  { id: 'f9c941d5-2f1c-4b33-9d6a-222222222222', participantName: 'Maya Rodriguez', participantRole: 'Worker', participantAvatarUrl: demoProfiles[1].avatarUrl, lastMessage: 'I can share my availability for next week.', lastMessageAt: ago(120) },
];

export const demoMessages: Message[] = [
  { id: 'a0c941d5-2f1c-4b33-9d6a-111111111111', conversationId: demoConversations[0].id, senderName: 'Desert Shift Logistics', body: 'Thanks for reaching out. Are you available for a quick chat?', createdAt: ago(18) },
  { id: 'a0c941d5-2f1c-4b33-9d6a-222222222222', conversationId: demoConversations[1].id, senderName: 'Maya Rodriguez', body: 'I can share my availability for next week.', createdAt: ago(120) },
];

export const currentUser = demoProfiles[1];
