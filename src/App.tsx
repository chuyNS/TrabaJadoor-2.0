import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  CircleDollarSign,
  Calculator,
  TrendingUp,
  Clock3,
  Compass,
  Filter,
  Heart,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  LoaderCircle,
  MapPin,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Send,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { demoConversations, demoGroups, demoJobs, demoMessages, demoPosts, demoProfiles, currentUser } from '@/data/demo';
import { hasSupabaseConfig, supabase } from '@/lib/supabase';
import type { Comment, Conversation, Group, Job, JobFilters, Message, Post, PostType, Profile, View } from '@/lib/types';

type CreateMode = 'job' | 'community' | 'gig';
type SearchResult = { type: 'job' | 'profile' | 'group'; id: string; title: string; meta: string };
type Toast = { message: string; tone?: 'success' | 'info' };

type NavItem = { id: View; label: string; icon: LucideIcon };

const navItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: Compass },
  { id: 'jobs', label: 'Find work', icon: BriefcaseBusiness },
  { id: 'create', label: 'Create', icon: Plus },
  { id: 'groups', label: 'Groups', icon: Users },
  { id: 'messages', label: 'Messages', icon: MessageCircle },
  { id: 'timepay', label: 'Time & Pay', icon: CircleDollarSign },
];

const initialJobFilters: JobFilters = { location: 'All locations', industry: 'All industries', employmentType: 'All work types', shift: 'All shifts', experience: 'Any experience' };

const formatRelative = (date: string): string => {
  const minutes = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
};

const initials = (name: string): string => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

const asRecord = (value: unknown): Record<string, unknown> => (typeof value === 'object' && value !== null ? value as Record<string, unknown> : {});
const asText = (value: unknown): string => typeof value === 'string' ? value : '';
const asArray = (value: unknown): string[] => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

const mapProfile = (row: unknown): Profile => {
  const item = asRecord(row);
  return {
    id: asText(item.id), accountType: asText(item.account_type) as Profile['accountType'], name: asText(item.name), avatarUrl: asText(item.avatar_url) || null,
    location: asText(item.location), bio: asText(item.bio), skills: asArray(item.skills), experience: asText(item.experience), interests: asArray(item.interests), resumeUrl: asText(item.resume_url) || null, contactEmail: asText(item.contact_email) || null,
  };
};

const mapGroup = (row: unknown): Group => {
  const item = asRecord(row);
  return { id: asText(item.id), name: asText(item.name), category: asText(item.category), location: asText(item.location), description: asText(item.description), memberCount: Number(item.member_count) || 0 };
};

const mapComment = (row: unknown): Comment => {
  const item = asRecord(row);
  return { id: asText(item.id), postId: asText(item.post_id), authorName: asText(item.author_name), authorAvatarUrl: asText(item.author_avatar_url) || null, body: asText(item.body), createdAt: asText(item.created_at) };
};

const mapJob = (row: unknown, profiles: Profile[]): Job => {
  const item = asRecord(row);
  const employerProfileId = asText(item.employer_profile_id) || null;
  return {
    id: asText(item.id), employerProfileId, title: asText(item.title), companyName: asText(item.company_name), payLabel: asText(item.pay_label), location: asText(item.location), hoursLabel: asText(item.hours_label), shift: asText(item.shift) as Job['shift'], employmentType: asText(item.employment_type) as Job['employmentType'], industry: asText(item.industry), experienceRequired: asText(item.experience_required), description: asText(item.description), requirements: asArray(item.requirements), applicationMethod: asText(item.application_method), createdAt: asText(item.created_at), employer: profiles.find((profile) => profile.id === employerProfileId),
  };
};

const mapPost = (row: unknown, profiles: Profile[], groups: Group[], comments: Comment[]): Post => {
  const item = asRecord(row);
  const authorProfileId = asText(item.author_profile_id) || null;
  const groupId = asText(item.group_id) || null;
  const id = asText(item.id);
  return { id, authorProfileId, groupId, postType: asText(item.post_type) as PostType, body: asText(item.body), imageUrl: asText(item.image_url) || null, likesCount: Number(item.likes_count) || 0, createdAt: asText(item.created_at), author: profiles.find((profile) => profile.id === authorProfileId), group: groups.find((group) => group.id === groupId), comments: comments.filter((comment) => comment.postId === id) };
};

function Avatar({ profile, name, src, size = 'medium' }: { profile?: Profile; name?: string; src?: string | null; size?: 'small' | 'medium' | 'large' }) {
  const displayName = profile?.name ?? name ?? 'Trabajadoor';
  const image = profile?.avatarUrl ?? src;
  return image ? <img className={`avatar avatar-${size}`} src={image} alt={`${displayName} profile`} /> : <div className={`avatar avatar-${size} avatar-fallback`}>{initials(displayName)}</div>;
}

function App() {
  const [view, setView] = useState<View>('home');
  const [payRate, setPayRate] = useState('15');
  const [weeklyHours, setWeeklyHours] = useState('40');
  const [taxEstimate, setTaxEstimate] = useState('18');
  const [clockedIn, setClockedIn] = useState(false);
  const [clockStartedAt, setClockStartedAt] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [profiles, setProfiles] = useState<Profile[]>(demoProfiles);
  const [groups, setGroups] = useState<Group[]>(demoGroups);
  const [posts, setPosts] = useState<Post[]>(demoPosts);
  const [jobs, setJobs] = useState<Job[]>(demoJobs);
  const [conversations, setConversations] = useState<Conversation[]>(demoConversations);
  const [messages, setMessages] = useState<Message[]>(demoMessages);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [jobSearch, setJobSearch] = useState('');
  const [jobFilters, setJobFilters] = useState<JobFilters>(initialJobFilters);
  const [payFilter, setPayFilter] = useState('Any pay');
  const [showFilters, setShowFilters] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [createMode, setCreateMode] = useState<CreateMode>('job');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>([]);
  const [activeConversationId, setActiveConversationId] = useState(demoConversations[0].id);
  const [messageDraft, setMessageDraft] = useState('');
  const [toast, setToast] = useState<Toast | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [createForm, setCreateForm] = useState({ title: '', companyName: '', body: '', payLabel: '', location: 'El Paso, TX', hoursLabel: '', industry: 'General employment', employmentType: 'full-time', shift: 'day', experienceRequired: 'No experience required', requirements: '', applicationMethod: 'Message employer' });

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hasSupabaseConfig) return;
    let mounted = true;
    const loadData = async (): Promise<void> => {
      setIsLoading(true);
      const [profileResult, groupResult, postResult, commentResult, jobResult, conversationResult, messageResult] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: true }),
        supabase.from('groups').select('*').order('member_count', { ascending: false }),
        supabase.from('posts').select('*').order('created_at', { ascending: false }),
        supabase.from('comments').select('*').order('created_at', { ascending: true }),
        supabase.from('jobs').select('*').order('created_at', { ascending: false }),
        supabase.from('conversations').select('*').order('last_message_at', { ascending: false }),
        supabase.from('messages').select('*').order('created_at', { ascending: true }),
      ]);
      if (!mounted) return;
      const loadedProfiles = profileResult.data?.length ? profileResult.data.map(mapProfile) : demoProfiles;
      const loadedGroups = groupResult.data?.length ? groupResult.data.map(mapGroup) : demoGroups;
      const loadedComments = commentResult.data?.length ? commentResult.data.map(mapComment) : demoPosts.flatMap((post) => post.comments);
      setProfiles(loadedProfiles);
      setGroups(loadedGroups);
      setPosts(postResult.data?.length ? postResult.data.map((row: unknown) => mapPost(row, loadedProfiles, loadedGroups, loadedComments)) : demoPosts);
      setJobs(jobResult.data?.length ? jobResult.data.map((row: unknown) => mapJob(row, loadedProfiles)) : demoJobs);
      setConversations(conversationResult.data?.length ? conversationResult.data.map((row: unknown) => { const item = asRecord(row); return { id: asText(item.id), participantName: asText(item.participant_name), participantRole: asText(item.participant_role), participantAvatarUrl: asText(item.participant_avatar_url) || null, lastMessage: asText(item.last_message), lastMessageAt: asText(item.last_message_at) }; }) : demoConversations);
      setMessages(messageResult.data?.length ? messageResult.data.map((row: unknown) => { const item = asRecord(row); return { id: asText(item.id), conversationId: asText(item.conversation_id), senderName: asText(item.sender_name), body: asText(item.body), createdAt: asText(item.created_at) }; }) : demoMessages);
      setIsLoading(false);
    };
    void loadData();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeConversation = conversations.find((conversation) => conversation.id === activeConversationId) ?? conversations[0];
  const activeMessages = messages.filter((message) => message.conversationId === activeConversation?.id);
  const profileJobs = selectedProfile ? jobs.filter((job) => job.employerProfileId === selectedProfile.id) : [];

  const searchResults = useMemo<SearchResult[]>(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    const jobResults = jobs.filter((job) => `${job.title} ${job.companyName} ${job.location} ${job.industry}`.toLowerCase().includes(query)).slice(0, 3).map((job) => ({ type: 'job' as const, id: job.id, title: job.title, meta: `${job.companyName} · ${job.location}` }));
    const profileResults = profiles.filter((profile) => `${profile.name} ${profile.location} ${profile.accountType} ${profile.skills.join(' ')}`.toLowerCase().includes(query)).slice(0, 2).map((profile) => ({ type: 'profile' as const, id: profile.id, title: profile.name, meta: `${profile.accountType === 'employer' ? 'Employer' : 'Worker'} · ${profile.location}` }));
    const groupResults = groups.filter((group) => `${group.name} ${group.location} ${group.category}`.toLowerCase().includes(query)).slice(0, 2).map((group) => ({ type: 'group' as const, id: group.id, title: group.name, meta: `${group.category} · ${group.location}` }));
    return [...jobResults, ...profileResults, ...groupResults].slice(0, 6);
  }, [groups, jobs, profiles, search]);

  const handleSearchResult = (result: SearchResult): void => {
    if (result.type === 'job') {
      setJobSearch(result.title);
      setView('jobs');
    } else if (result.type === 'profile') {
      const profile = profiles.find((item) => item.id === result.id);
      if (profile) setSelectedProfile(profile);
    } else {
      const group = groups.find((item) => item.id === result.id);
      if (group) {
        setSelectedGroup(group);
        setView('groups');
      }
    }
    setSearch('');
  };

  const filteredJobs = useMemo(() => jobs.filter((job) => {
    const searchText = `${job.title} ${job.companyName} ${job.location} ${job.industry}`.toLowerCase();
    const matchesSearch = searchText.includes(jobSearch.toLowerCase());
    const matchesLocation = jobFilters.location === 'All locations' || job.location === jobFilters.location;
    const matchesIndustry = jobFilters.industry === 'All industries' || job.industry === jobFilters.industry;
    const matchesType = jobFilters.employmentType === 'All work types' || job.employmentType === jobFilters.employmentType;
    const matchesShift = jobFilters.shift === 'All shifts' || job.shift === jobFilters.shift;
    const matchesExperience = jobFilters.experience === 'Any experience' || job.experienceRequired.toLowerCase().includes(jobFilters.experience.toLowerCase());
    const hourlyPay = Number(job.payLabel.replace(/[^0-9.]/g, '').split('.')[0]);
    const matchesPay = payFilter === 'Any pay' || (payFilter === '$20+ / hour' ? hourlyPay >= 20 : payFilter === '$17–$19 / hour' ? hourlyPay >= 17 && hourlyPay < 20 : hourlyPay < 17);
    return matchesSearch && matchesLocation && matchesIndustry && matchesType && matchesShift && matchesExperience && matchesPay;
  }), [jobFilters, jobSearch, jobs, payFilter]);

  const showMessage = (message: string, tone: Toast['tone'] = 'success'): void => setToast({ message, tone });
  const updateCreateField = (field: keyof typeof createForm, value: string): void => setCreateForm((current) => ({ ...current, [field]: value }));

  const handleLike = async (post: Post): Promise<void> => {
    const nextLiked = !likedPosts[post.id];
    const nextCount = Math.max(0, post.likesCount + (nextLiked ? 1 : -1));
    setLikedPosts((current) => ({ ...current, [post.id]: nextLiked }));
    setPosts((current) => current.map((item) => item.id === post.id ? { ...item, likesCount: nextCount } : item));
    if (hasSupabaseConfig) {
      const { error } = await supabase.from('posts').update({ likes_count: nextCount }).eq('id', post.id);
      if (error) showMessage('Like saved on this device, but could not sync right now.', 'info');
    }
  };

  const handleComment = async (post: Post): Promise<void> => {
    const body = commentDrafts[post.id]?.trim();
    if (!body) return;
    const comment: Comment = { id: crypto.randomUUID(), postId: post.id, authorName: currentUser.name, authorAvatarUrl: currentUser.avatarUrl, body, createdAt: new Date().toISOString() };
    setPosts((current) => current.map((item) => item.id === post.id ? { ...item, comments: [...item.comments, comment] } : item));
    setCommentDrafts((current) => ({ ...current, [post.id]: '' }));
    setExpandedComments((current) => ({ ...current, [post.id]: true }));
    if (hasSupabaseConfig) {
      const { error } = await supabase.from('comments').insert({ post_id: post.id, author_name: comment.authorName, author_avatar_url: comment.authorAvatarUrl, body: comment.body });
      if (error) showMessage('Comment added for this demo, but could not sync right now.', 'info');
    }
  };

  const handleShare = async (post: Post): Promise<void> => {
    const text = `Check out this opportunity on Trabajadoor: ${post.body}`;
    try {
      await navigator.clipboard?.writeText(text);
      showMessage('Post copied to your clipboard.');
    } catch {
      showMessage('Post ready to share from Trabajadoor.', 'info');
    }
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const now = new Date().toISOString();
    if (createMode === 'job') {
      if (!createForm.title.trim() || !createForm.companyName.trim() || !createForm.payLabel.trim()) return;
      const job: Job = { id: crypto.randomUUID(), employerProfileId: currentUser.id, title: createForm.title.trim(), companyName: createForm.companyName.trim(), payLabel: createForm.payLabel.trim(), location: createForm.location, hoursLabel: createForm.hoursLabel || 'Schedule discussed with employer', shift: createForm.shift as Job['shift'], employmentType: createForm.employmentType as Job['employmentType'], industry: createForm.industry, experienceRequired: createForm.experienceRequired, description: createForm.body.trim() || 'A new sample opportunity shared with the Trabajadoor community.', requirements: createForm.requirements.split('\n').map((item) => item.trim()).filter(Boolean), applicationMethod: createForm.applicationMethod, createdAt: now, employer: currentUser };
      setJobs((current) => [job, ...current]);
      if (hasSupabaseConfig) {
        const { error } = await supabase.from('jobs').insert({ employer_profile_id: currentUser.id, title: job.title, company_name: job.companyName, pay_label: job.payLabel, location: job.location, hours_label: job.hoursLabel, shift: job.shift, employment_type: job.employmentType, industry: job.industry, experience_required: job.experienceRequired, description: job.description, requirements: job.requirements, application_method: job.applicationMethod });
        if (error) showMessage('Listing added to the demo, but could not sync right now.', 'info');
      }
      showMessage('Your sample listing is live in Find work.');
      setView('jobs');
    } else {
      if (!createForm.body.trim()) return;
      const post: Post = { id: crypto.randomUUID(), authorProfileId: currentUser.id, postType: createMode, body: createForm.body.trim(), likesCount: 0, createdAt: now, author: currentUser, comments: [] };
      setPosts((current) => [post, ...current]);
      if (hasSupabaseConfig) {
        const { error } = await supabase.from('posts').insert({ author_profile_id: currentUser.id, post_type: createMode, body: post.body });
        if (error) showMessage('Post added to the demo, but could not sync right now.', 'info');
      }
      showMessage(createMode === 'gig' ? 'Your sample quick gig is live.' : 'Your community post is live.');
      setView('home');
    }
    setShowCreate(false);
    setCreateForm({ title: '', companyName: '', body: '', payLabel: '', location: 'El Paso, TX', hoursLabel: '', industry: 'General employment', employmentType: 'full-time', shift: 'day', experienceRequired: 'No experience required', requirements: '', applicationMethod: 'Message employer' });
  };

  const handleJoinGroup = async (group: Group): Promise<void> => {
    const isJoined = joinedGroupIds.includes(group.id);
    setJoinedGroupIds((current) => isJoined ? current.filter((id) => id !== group.id) : [...current, group.id]);
    setGroups((current) => current.map((item) => item.id === group.id ? { ...item, memberCount: Math.max(0, item.memberCount + (isJoined ? -1 : 1)) } : item));
    if (!isJoined && hasSupabaseConfig) await supabase.from('group_members').insert({ group_id: group.id, member_label: currentUser.name });
    showMessage(isJoined ? `You left ${group.name}.` : `You joined ${group.name}.`);
  };

  const handleSendMessage = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const body = messageDraft.trim();
    if (!body || !activeConversation) return;
    const message: Message = { id: crypto.randomUUID(), conversationId: activeConversation.id, senderName: currentUser.name, body, createdAt: new Date().toISOString() };
    setMessages((current) => [...current, message]);
    setConversations((current) => current.map((conversation) => conversation.id === activeConversation.id ? { ...conversation, lastMessage: body, lastMessageAt: message.createdAt } : conversation));
    setMessageDraft('');
    if (hasSupabaseConfig) {
      const { error } = await supabase.from('messages').insert({ conversation_id: activeConversation.id, sender_name: currentUser.name, body });
      if (error) showMessage('Message added to the demo, but could not sync right now.', 'info');
    }
  };

  const resetFilters = (): void => { setJobFilters(initialJobFilters); setPayFilter('Any pay'); };

  const renderPost = (post: Post): JSX.Element => {
    const author = post.author ?? profiles.find((profile) => profile.id === post.authorProfileId) ?? currentUser;
    const isLiked = Boolean(likedPosts[post.id]);
    return <article className="post-card" key={post.id}>
      <div className="post-heading">
        <button className="profile-button" onClick={() => setSelectedProfile(author)}><Avatar profile={author} /><span><strong>{author.name}</strong><small>{author.accountType === 'employer' ? 'Employer' : 'Worker'} · {formatRelative(post.createdAt)}</small></span></button>
        <span className={`post-type post-type-${post.postType}`}>{post.postType === 'hiring' ? 'Hiring' : post.postType === 'gig' ? 'Quick gig' : 'Community'}</span>
      </div>
      <p className="post-copy">{post.body}</p>
      {post.imageUrl && <img className="post-image" src={post.imageUrl} alt="Sample work community scene" />}
      <div className="post-context"><Users size={14} /> {post.group?.name ?? 'Trabajadoor community'} <span>·</span> Sample data</div>
      <div className="post-stats"><span>{post.likesCount} likes</span><span>{post.comments.length} comments</span></div>
      <div className="post-actions">
        <button className={isLiked ? 'action-button is-active' : 'action-button'} onClick={() => void handleLike(post)}><Heart size={17} fill={isLiked ? 'currentColor' : 'none'} /> Like</button>
        <button className="action-button" onClick={() => setExpandedComments((current) => ({ ...current, [post.id]: !current[post.id] }))}><MessageCircle size={17} /> Comment</button>
        <button className="action-button" onClick={() => void handleShare(post)}><Share2 size={17} /> Share</button>
      </div>
      {expandedComments[post.id] && <div className="comments-area">
        {post.comments.map((comment) => <div className="comment" key={comment.id}><Avatar name={comment.authorName} src={comment.authorAvatarUrl} size="small" /><div><strong>{comment.authorName}</strong><p>{comment.body}</p><small>{formatRelative(comment.createdAt)}</small></div></div>)}
        <form className="comment-form" onSubmit={(event) => { event.preventDefault(); void handleComment(post); }}><Avatar profile={currentUser} size="small" /><input value={commentDrafts[post.id] ?? ''} onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))} placeholder="Add to the conversation" aria-label="Add a comment" /><button aria-label="Post comment" type="submit"><Send size={16} /></button></form>
      </div>}
    </article>;
  };

  const renderJobCard = (job: Job): JSX.Element => <article className="job-card" key={job.id}>
    <div className="job-card-top"><div className="company-mark"><Building2 size={20} /></div><span className="sample-pill">Sample listing</span></div>
    <button className="job-title-button" onClick={() => setSelectedJob(job)}><h3>{job.title}</h3><ArrowUpRight size={17} /></button>
    <p className="company-name">{job.companyName}</p>
    <div className="job-meta"><span><CircleDollarSign size={15} /> {job.payLabel}</span><span><MapPin size={15} /> {job.location}</span><span><Clock3 size={15} /> {job.hoursLabel}</span></div>
    <div className="job-tags"><span>{job.employmentType}</span><span>{job.shift === 'night' ? <Moon size={13} /> : <Sun size={13} />} {job.shift}</span><span>{job.industry}</span></div>
    <p className="job-description">{job.description}</p>
    <div className="job-card-footer"><button className="text-button" onClick={() => setSelectedJob(job)}>View details <ArrowUpRight size={15} /></button><button className="mini-message" onClick={() => { setView('messages'); showMessage(`Opening a conversation about ${job.title}.`, 'info'); }}><MessageCircle size={15} /> Message</button></div>
  </article>;

  const renderHome = (): JSX.Element => <>
    <div className="home-search-wrap">
      <form className="home-search search-field" onSubmit={(event) => { event.preventDefault(); if (search.trim()) { setJobSearch(search.trim()); setView('jobs'); setSearch(''); } }}>
        <Search size={19} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search jobs, employers, people, or groups" aria-label="Search jobs, employers, people, or groups" /><button type="submit" aria-label="Search"><ArrowUpRight size={17} /></button>
      </form>
      {searchResults.length > 0 && <div className="search-results">{searchResults.map((result) => <button key={`${result.type}-${result.id}`} onClick={() => handleSearchResult(result)}><span className={`search-result-icon search-result-${result.type}`}>{result.type === 'job' ? <BriefcaseBusiness size={15} /> : result.type === 'profile' ? <UserRound size={15} /> : <Users size={15} />}</span><span><strong>{result.title}</strong><small>{result.meta}</small></span><ArrowUpRight size={15} /></button>)}</div>}
    </div>
    <section className="welcome-banner welcome-banner-compact">
      <div><span className="eyebrow light">YOUR NEXT STEP STARTS HERE</span><h1>Open doors. <em>Find opportunities.</em></h1><p>Good things start with a connection. Find local work and your community.</p></div>
      <div className="welcome-art"><img src="/00173323-85CB-472B-AA7D-0F897B3F6000.png" alt="Trabajadoor open door" /></div>
    </section>
    <div className="home-shortcuts" aria-label="Quick links">
      <button onClick={() => setView('jobs')}><span><BriefcaseBusiness size={17} /></span><strong>Find work</strong><small>Browse local jobs</small></button>
      <button onClick={() => setView('groups')}><span><Users size={17} /></span><strong>Explore groups</strong><small>Meet your community</small></button>
    </div>
    <div className="home-layout">
      <main className="feed-column">
        <div className="composer-card"><Avatar profile={currentUser} /><button onClick={() => { setCreateMode('community'); setShowCreate(true); }}>Share an update, a lead, or a question...</button><button className="composer-action" onClick={() => { setCreateMode('gig'); setShowCreate(true); }}><Sparkles size={16} /> Quick gig</button></div>
        <div className="feed-filter"><div><span className="eyebrow">YOUR COMMUNITY</span><strong>Latest from your network</strong></div><button onClick={() => showMessage('Your feed is showing the newest sample posts.', 'info')}>Latest <ChevronDown size={15} /></button></div>
        {isLoading && <div className="loading-line"><LoaderCircle size={17} className="spin" /> Syncing sample community data...</div>}
        {posts.map(renderPost)}
      </main>
      <aside className="home-rail">
        <div className="rail-card profile-summary"><div className="rail-cover"></div><div className="rail-profile"><Avatar profile={currentUser} size="large" /><button onClick={() => setSelectedProfile(currentUser)}><strong>{currentUser.name}</strong><span>Worker profile</span></button></div><div className="profile-progress"><div><span>Profile strength</span><strong>72%</strong></div><div className="progress-track"><span></span></div><p>Add your resume and one more skill to stand out.</p></div><button className="outline-button" onClick={() => setSelectedProfile(currentUser)}>View profile <ArrowUpRight size={15} /></button></div>
        <div className="rail-card"><div className="rail-card-heading"><div><span className="eyebrow">NEAR YOU</span><h3>Fresh opportunities</h3></div><button onClick={() => setView('jobs')}>See all</button></div>{jobs.slice(0, 2).map((job) => <button className="mini-job" key={job.id} onClick={() => setSelectedJob(job)}><div className="mini-job-icon"><BriefcaseBusiness size={16} /></div><div><strong>{job.title}</strong><span>{job.companyName}</span><small>{job.payLabel} · {job.location}</small></div><ArrowUpRight size={15} /></button>)}</div>
        <div className="rail-card groups-rail"><div className="rail-card-heading"><div><span className="eyebrow">YOUR SPACES</span><h3>Groups to explore</h3></div><button onClick={() => setView('groups')}>All groups</button></div>{groups.slice(0, 3).map((group) => <button className="group-row" key={group.id} onClick={() => { setSelectedGroup(group); setView('groups'); }}><span className="group-dot">{group.name.charAt(0)}</span><span><strong>{group.name}</strong><small>{group.memberCount.toLocaleString()} members</small></span><ChevronDown size={15} /></button>)}</div>
      </aside>
    </div>
  </>;

  const renderJobs = (): JSX.Element => <>
    <div className="page-intro"><div><span className="eyebrow">LOCAL EMPLOYMENT MARKETPLACE</span><h1>Find work that fits your life.</h1><p>Browse sample opportunities shared by employers in your community.</p></div><button className="button button-primary" onClick={() => { setCreateMode('job'); setShowCreate(true); }}><Plus size={17} /> Post a listing</button></div>
    <div className="job-search-panel"><div className="search-field large-search"><Search size={19} /><input value={jobSearch} onChange={(event) => setJobSearch(event.target.value)} placeholder="Search jobs, skills, or companies" /><button aria-label="Clear search" className="clear-search" onClick={() => setJobSearch('')}><X size={16} /></button></div><button className="filter-button" onClick={() => setShowFilters((current) => !current)}><SlidersHorizontal size={17} /> Filters <span>{Object.values(jobFilters).filter((value) => !value.startsWith('All') && value !== 'Any experience').length + (payFilter !== 'Any pay' ? 1 : 0)}</span></button></div>
    {showFilters && <div className="filter-panel"><div className="filter-panel-heading"><div><span className="eyebrow">NARROW YOUR SEARCH</span><h3>Find your fit</h3></div><button className="text-button" onClick={resetFilters}>Clear all</button></div><div className="filter-grid"><label>Location<select value={jobFilters.location} onChange={(event) => setJobFilters((current) => ({ ...current, location: event.target.value }))}><option>All locations</option><option>East El Paso</option><option>Central El Paso</option><option>West El Paso</option></select></label><label>Industry<select value={jobFilters.industry} onChange={(event) => setJobFilters((current) => ({ ...current, industry: event.target.value }))}><option>All industries</option><option>Warehouse & logistics</option><option>Restaurant & hospitality</option><option>Construction</option></select></label><label>Pay range<select value={payFilter} onChange={(event) => setPayFilter(event.target.value)}><option>Any pay</option><option>Under $17 / hour</option><option>$17–$19 / hour</option><option>$20+ / hour</option></select></label><label>Work type<select value={jobFilters.employmentType} onChange={(event) => setJobFilters((current) => ({ ...current, employmentType: event.target.value }))}><option>All work types</option><option>full-time</option><option>part-time</option><option>temporary</option><option>permanent</option></select></label><label>Shift<select value={jobFilters.shift} onChange={(event) => setJobFilters((current) => ({ ...current, shift: event.target.value }))}><option>All shifts</option><option>day</option><option>night</option><option>flexible</option></select></label><label>Experience<select value={jobFilters.experience} onChange={(event) => setJobFilters((current) => ({ ...current, experience: event.target.value }))}><option>Any experience</option><option>No experience required</option><option>1+ year preferred</option><option>Detail-oriented</option></select></label></div></div>}
    <div className="results-heading"><div><strong>{filteredJobs.length} sample opportunities</strong><span>in and around El Paso</span></div><div className="results-view"><button className="active"><LayoutGrid size={16} /></button><button onClick={() => showMessage('List view is coming with your next search preference.', 'info')}><ListFilterIcon /></button></div></div>
    <div className="job-grid">{filteredJobs.length ? filteredJobs.map(renderJobCard) : <div className="empty-state"><Search size={28} /><h3>No sample listings match yet</h3><p>Try clearing a filter or searching for another skill.</p><button className="outline-button" onClick={resetFilters}>Reset filters</button></div>}</div>
  </>;

  const renderGroups = (): JSX.Element => {
    const activeGroup = selectedGroup;
    const groupPosts = activeGroup ? posts.filter((post) => post.groupId === activeGroup.id) : [];
    return activeGroup ? <>
      <button className="back-link" onClick={() => setSelectedGroup(null)}><ChevronLeft size={17} /> All groups</button>
      <section className="group-detail-hero"><div className="group-detail-mark">{activeGroup.name.charAt(0)}</div><div><span className="eyebrow light">{activeGroup.category} COMMUNITY</span><h1>{activeGroup.name}</h1><p>{activeGroup.description}</p><span className="group-detail-meta"><Users size={15} /> {activeGroup.memberCount.toLocaleString()} members · {activeGroup.location}</span></div><button className={`button ${joinedGroupIds.includes(activeGroup.id) ? 'button-light active-join' : 'button-light'}`} onClick={() => void handleJoinGroup(activeGroup)}>{joinedGroupIds.includes(activeGroup.id) ? <Check size={17} /> : <Plus size={17} />} {joinedGroupIds.includes(activeGroup.id) ? 'Joined' : 'Join group'}</button></section>
      <div className="group-content"><div className="section-heading"><div><span className="eyebrow">COMMUNITY DISCUSSION</span><h2>What people are sharing</h2></div><button className="button button-primary" onClick={() => { setCreateMode('community'); setShowCreate(true); }}><Plus size={17} /> Start a post</button></div>{groupPosts.length ? groupPosts.map(renderPost) : <div className="empty-state"><MessageCircle size={28} /><h3>Start the first conversation</h3><p>Share a lead, ask a question, or help someone find their next step.</p><button className="button button-primary" onClick={() => { setCreateMode('community'); setShowCreate(true); }}>Create a post</button></div>}</div>
    </> : <>
      <div className="page-intro"><div><span className="eyebrow">PEOPLE HELPING PEOPLE MOVE FORWARD</span><h1>Find your people.</h1><p>Join local spaces where work conversations feel more human.</p></div><button className="button button-primary" onClick={() => { setCreateMode('community'); setShowCreate(true); }}><Plus size={17} /> Start a discussion</button></div>
      <div className="group-feature"><div className="feature-icon"><Users size={22} /></div><div><span className="eyebrow">COMMUNITY SPOTLIGHT</span><h2>One good connection can change your next chapter.</h2><p>Ask practical questions, share what you know, and find a community that understands the work.</p></div><ArrowUpRight size={21} /></div>
      <div className="group-grid">{groups.map((group) => <article className="group-card" key={group.id}><div className="group-card-top"><div className="group-large-mark">{group.name.charAt(0)}</div><span>{group.category}</span></div><h3>{group.name}</h3><p>{group.description}</p><div className="group-card-footer"><span><Users size={15} /> {group.memberCount.toLocaleString()} members</span><button className="outline-button" onClick={() => setSelectedGroup(group)}>Open group <ArrowUpRight size={15} /></button></div></article>)}</div>
    </>;
  };

  const renderTimePay = (): JSX.Element => {
    const rate = Math.max(0, Number(payRate) || 0);
    const hours = Math.max(0, Number(weeklyHours) || 0);
    const regularHours = Math.min(40, hours);
    const overtimeHours = Math.max(0, hours - 40);
    const regularPay = regularHours * rate;
    const overtimePay = overtimeHours * rate * 1.5;
    const grossPay = regularPay + overtimePay;
    const estimatedDeductions = grossPay * Math.min(60, Math.max(0, Number(taxEstimate) || 0)) / 100;
    const takeHome = grossPay - estimatedDeductions;
    return <>
      <div className="page-intro compact"><div><span className="eyebrow">YOUR WORK, YOUR MONEY</span><h1>Time & Pay</h1><p>Understand your hours, estimate your paycheck, and keep track of your work.</p></div><span className="sample-pill">Preview feature</span></div>
      <section className="earnings-hero"><div><span>ESTIMATED WEEKLY TAKE-HOME</span><strong>${takeHome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong><small>Based on the hours and estimated deductions below</small></div><TrendingUp size={35} /></section>
      <div className="earnings-stat-grid"><article className="earnings-stat"><span>Gross weekly pay</span><strong>${grossPay.toFixed(2)}</strong></article><article className="earnings-stat"><span>Estimated deductions</span><strong>${estimatedDeductions.toFixed(2)}</strong></article><article className="earnings-stat"><span>Regular hours</span><strong>{regularHours.toFixed(1)} hrs</strong></article><article className="earnings-stat"><span>Overtime hours</span><strong>{overtimeHours.toFixed(1)} hrs</strong></article></div>
      <div className="timepay-grid"><section className="timepay-panel"><div className="timepay-panel-heading"><div><span className="eyebrow">PLAN YOUR PAYCHECK</span><h2><Calculator size={20}/> Pay calculator</h2></div></div><div className="timepay-fields"><label>Hourly rate ($)<input type="number" min="0" step="0.01" value={payRate} onChange={(event) => setPayRate(event.target.value)} /></label><label>Hours this week<input type="number" min="0" max="168" step="0.5" value={weeklyHours} onChange={(event) => setWeeklyHours(event.target.value)} /></label><label>Estimated deductions (%)<input type="number" min="0" max="60" step="1" value={taxEstimate} onChange={(event) => setTaxEstimate(event.target.value)} /></label></div><div className="pay-breakdown"><div><span>Regular pay ({regularHours} hrs)</span><strong>${regularPay.toFixed(2)}</strong></div><div><span>Overtime pay ({overtimeHours} hrs at 1.5×)</span><strong>${overtimePay.toFixed(2)}</strong></div><div className="pay-breakdown-total"><span>Estimated gross</span><strong>${grossPay.toFixed(2)}</strong></div><div><span>Estimated deductions</span><strong>−${estimatedDeductions.toFixed(2)}</strong></div></div><p className="timepay-disclaimer">Planning estimate only. Actual take-home pay depends on taxes, benefits, deductions, and overtime eligibility. This demo assumes overtime after 40 hours in a workweek.</p></section>
      <section className="timepay-panel clock-panel"><div className="timepay-panel-heading"><div><span className="eyebrow">SHIFT TRACKER</span><h2><Clock3 size={20}/> Time clock</h2></div><span className={`clock-status ${clockedIn ? 'is-clocked' : ''}`}>{clockedIn ? 'Clocked in' : 'Not clocked in'}</span></div><div className="clock-face"><Clock3 size={34}/><strong>{clockedIn ? 'Shift started' : 'Ready when you are'}</strong><span>{clockStartedAt ? `Started ${clockStartedAt}` : 'Your shift time will appear here.'}</span></div><button className="button button-primary full-width" onClick={() => { if (clockedIn) { setClockedIn(false); showMessage('Clock-out recorded in this demo.', 'info'); } else { const now = new Date(); setClockStartedAt(now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })); setClockedIn(true); showMessage('Clock-in recorded in this demo.', 'success'); } }}>{clockedIn ? 'Clock out' : 'Clock in'}</button><p className="timepay-disclaimer">Demo only: clock events are not sent to an employer or saved to a payroll system.</p></section></div>
    </>;
  };

  const renderMessages = (): JSX.Element => <>
    <div className="page-intro compact"><div><span className="eyebrow">DIRECT CONNECTIONS</span><h1>Keep the conversation moving.</h1><p>Message employers, workers, and people from your groups.</p></div><button className="button button-primary" onClick={() => showMessage('Choose a job or profile to start a new conversation.', 'info')}><Plus size={17} /> New message</button></div>
    <div className="messages-shell"><aside className="conversation-list"><div className="conversation-list-head"><strong>Inbox</strong><span>{conversations.length}</span></div>{conversations.map((conversation) => <button className={`conversation-row ${conversation.id === activeConversation?.id ? 'active' : ''}`} key={conversation.id} onClick={() => setActiveConversationId(conversation.id)}><Avatar name={conversation.participantName} src={conversation.participantAvatarUrl} /><span><strong>{conversation.participantName}</strong><small>{conversation.lastMessage}</small></span><time>{formatRelative(conversation.lastMessageAt)}</time></button>)}</aside><section className="message-panel">{activeConversation ? <><div className="message-panel-head"><Avatar name={activeConversation.participantName} src={activeConversation.participantAvatarUrl} /><div><strong>{activeConversation.participantName}</strong><span>{activeConversation.participantRole} · Sample conversation</span></div><button onClick={() => { const profile = profiles.find((item) => item.name === activeConversation.participantName); if (profile) setSelectedProfile(profile); }}><Info size={18} /></button></div><div className="message-list"><div className="message-date">TODAY</div>{activeMessages.map((message) => <div className={`message-bubble ${message.senderName === currentUser.name ? 'mine' : ''}`} key={message.id}><p>{message.body}</p><small>{formatRelative(message.createdAt)}</small></div>)}<div className="message-note"><CheckCircle2 size={15} /> Messages are private to this demo conversation.</div></div><form className="message-compose" onSubmit={(event) => void handleSendMessage(event)}><input value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} placeholder="Write a message..." /><button type="submit" aria-label="Send message"><Send size={17} /></button></form></> : <div className="empty-state"><MessageCircle size={28} /><h3>Your inbox is ready</h3><p>Pick a conversation to get started.</p></div>}</section></div>
  </>;

  if (showSplash) return <div className="splash-screen"><img src="/00173323-85CB-472B-AA7D-0F897B3F6000.png" alt="Trabajadoor" /><div className="splash-wordmark">trabajadoor</div><span>Open doors. Find opportunities.</span></div>;

  return <div className="app-shell">
    <aside className="desktop-sidebar"><div className="brand-lockup"><img src="/9702F3C3-702A-4CA2-A245-A214BCF0BF73.png" alt="Trabajadoor" /><span>trabajadoor</span></div><div className="sidebar-label">WORKSPACE</div><nav>{navItems.map(({ id, label, icon: Icon }) => <button className={view === id ? 'active' : ''} key={id} onClick={() => id === 'create' ? setShowCreate(true) : setView(id)}><Icon size={19} />{label}{id === 'messages' && <span className="nav-badge">2</span>}</button>)}</nav><div className="sidebar-bottom"><div className="demo-notice"><Info size={16} /><span><strong>Demo mode</strong>All listings and profiles are sample data.</span></div><button className="profile-button sidebar-profile" onClick={() => setSelectedProfile(currentUser)}><Avatar profile={currentUser} size="small" /><span><strong>{currentUser.name}</strong><small>View profile</small></span><ChevronDown size={15} /></button></div></aside>
    <div className="mobile-topbar"><button className="brand-lockup" onClick={() => setView('home')}><img src="/9702F3C3-702A-4CA2-A245-A214BCF0BF73.png" alt="Trabajadoor" /><span>trabajadoor</span></button><div className="topbar-actions"><button aria-label="Notifications" onClick={() => showMessage('You are all caught up.', 'info')}><Bell size={19} /></button><button onClick={() => setSelectedProfile(currentUser)}><Avatar profile={currentUser} size="small" /></button></div></div>
    <main className="main-content"><header className="topbar"><div className="topbar-search search-field"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people, jobs, or groups" /><kbd>⌘ K</kbd></div><div className="topbar-actions"><button aria-label="Notifications" onClick={() => showMessage('You are all caught up.', 'info')}><Bell size={19} /></button><button className="topbar-profile" onClick={() => setSelectedProfile(currentUser)}><Avatar profile={currentUser} size="small" /><span><strong>{currentUser.name}</strong><small>Worker</small></span><ChevronDown size={15} /></button></div></header><div className="content-inner">{view === 'home' && renderHome()}{view === 'jobs' && renderJobs()}{view === 'groups' && renderGroups()}{view === 'messages' && renderMessages()}{view === 'timepay' && renderTimePay()}{view === 'create' && renderHome()}</div></main>
    <nav className="mobile-bottom-nav">{navItems.map(({ id, label, icon: Icon }) => <button className={view === id ? 'active' : ''} key={id} onClick={() => id === 'create' ? setShowCreate(true) : setView(id)}><Icon size={20} />{id === 'create' ? <span className="create-nav-icon"><Plus size={20} /></span> : null}<span>{label}</span></button>)}</nav>
    {selectedJob && <div className="modal-backdrop" onMouseDown={() => setSelectedJob(null)}><section className="detail-modal" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setSelectedJob(null)}><X size={18} /></button><div className="detail-top"><div className="company-mark large"><Building2 size={25} /></div><span className="sample-pill">Sample listing</span></div><span className="eyebrow">{selectedJob.industry}</span><h2>{selectedJob.title}</h2><p className="detail-company">{selectedJob.companyName} · {selectedJob.location}</p><div className="detail-stats"><span><CircleDollarSign size={16} /> {selectedJob.payLabel}</span><span><Clock3 size={16} /> {selectedJob.hoursLabel}</span><span>{selectedJob.employmentType}</span></div><div className="detail-section"><h3>About this opportunity</h3><p>{selectedJob.description}</p></div><div className="detail-section"><h3>What you’ll bring</h3><div className="requirement-list">{selectedJob.requirements.map((requirement) => <span key={requirement}><Check size={15} /> {requirement}</span>)}</div></div><div className="detail-section"><h3>How to apply</h3><p>{selectedJob.applicationMethod}. This is a sample listing for the Trabajadoor demo.</p></div><div className="detail-actions"><button className="button button-primary" onClick={() => { setSelectedJob(null); setView('messages'); showMessage(`Ready to message ${selectedJob.companyName}.`, 'info'); }}><MessageCircle size={17} /> Message employer</button><button className="outline-button" onClick={() => setSelectedProfile(selectedJob.employer ?? profiles[0])}>View employer</button></div></section></div>}
    {selectedProfile && <div className="modal-backdrop" onMouseDown={() => setSelectedProfile(null)}><section className="profile-modal" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setSelectedProfile(null)}><X size={18} /></button><div className="profile-modal-head"><Avatar profile={selectedProfile} size="large" /><div><span className="eyebrow">{selectedProfile.accountType === 'employer' ? 'EMPLOYER PROFILE' : 'WORKER PROFILE'}</span><h2>{selectedProfile.name}</h2><p><MapPin size={15} /> {selectedProfile.location}</p></div></div><div className="profile-bio"><p>{selectedProfile.bio}</p><span className="sample-pill">Sample profile</span></div><div className="profile-section"><h3>{selectedProfile.accountType === 'employer' ? 'What they do' : 'Skills & experience'}</h3><div className="skill-list">{[...selectedProfile.skills, selectedProfile.experience, ...selectedProfile.interests].map((skill) => <span key={skill}><BadgeCheck size={14} /> {skill}</span>)}</div></div>{selectedProfile.accountType === 'employer' && <div className="profile-section"><div className="section-heading small"><h3>Published opportunities</h3><span>{profileJobs.length} sample listings</span></div>{profileJobs.map((job) => <button className="profile-job-row" key={job.id} onClick={() => { setSelectedProfile(null); setSelectedJob(job); }}><span><strong>{job.title}</strong><small>{job.payLabel} · {job.location}</small></span><ArrowUpRight size={16} /></button>)}</div>}<button className="button button-primary full-width" onClick={() => { setSelectedProfile(null); setView('messages'); showMessage(`Ready to connect with ${selectedProfile.name}.`, 'info'); }}><MessageCircle size={17} /> Send a message</button></section></div>}
    {showCreate && <div className="modal-backdrop" onMouseDown={() => setShowCreate(false)}><section className="create-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">SHARE WITH THE COMMUNITY</span><h2>Create something useful.</h2><p>Every post is a chance to open a door for someone else.</p></div><button className="modal-close inline" onClick={() => setShowCreate(false)}><X size={18} /></button></div><div className="create-tabs">{(['job', 'community', 'gig'] as CreateMode[]).map((mode) => <button className={createMode === mode ? 'active' : ''} key={mode} onClick={() => setCreateMode(mode)}>{mode === 'job' ? <BriefcaseBusiness size={16} /> : mode === 'gig' ? <Sparkles size={16} /> : <MessageCircle size={16} />}{mode === 'job' ? 'Job listing' : mode === 'gig' ? 'Quick gig' : 'Community post'}</button>)}</div><form className="create-form" onSubmit={(event) => void handleCreate(event)}>{createMode === 'job' ? <><div className="form-grid"><label>Job title<input required value={createForm.title} onChange={(event) => updateCreateField('title', event.target.value)} placeholder="e.g. Front desk coordinator" /></label><label>Company name<input required value={createForm.companyName} onChange={(event) => updateCreateField('companyName', event.target.value)} placeholder="Your business" /></label><label>Pay range<input required value={createForm.payLabel} onChange={(event) => updateCreateField('payLabel', event.target.value)} placeholder="e.g. $18–$22 / hour" /></label><label>Location<select value={createForm.location} onChange={(event) => updateCreateField('location', event.target.value)}><option>El Paso, TX</option><option>East El Paso</option><option>Central El Paso</option><option>West El Paso</option></select></label><label>Work type<select value={createForm.employmentType} onChange={(event) => updateCreateField('employmentType', event.target.value)}><option>full-time</option><option>part-time</option><option>temporary</option><option>permanent</option></select></label><label>Shift<select value={createForm.shift} onChange={(event) => updateCreateField('shift', event.target.value)}><option>day</option><option>night</option><option>flexible</option></select></label></div><label>Schedule<input value={createForm.hoursLabel} onChange={(event) => updateCreateField('hoursLabel', event.target.value)} placeholder="e.g. Mon–Fri · 8:00 AM–4:30 PM" /></label><label>Describe the opportunity<textarea value={createForm.body} onChange={(event) => updateCreateField('body', event.target.value)} placeholder="What will someone do in this role?" rows={3} /></label><label>Requirements <span className="label-hint">One per line</span><textarea value={createForm.requirements} onChange={(event) => updateCreateField('requirements', event.target.value)} placeholder="Reliable transportation\nTeam player" rows={3} /></label></> : <><label>What do you want to share?<textarea required value={createForm.body} onChange={(event) => updateCreateField('body', event.target.value)} placeholder={createMode === 'gig' ? 'Describe the short-term work and what someone should know...' : 'Ask a question, share a lead, or start a conversation...'} rows={6} /></label><div className="create-helper"><ImageIcon size={17} /><span>Photos and files can be added when your profile is connected.</span></div></>}<div className="form-footer"><span><Info size={15} /> This will appear as sample community content.</span><button className="button button-primary" type="submit"><Plus size={17} /> Publish {createMode === 'job' ? 'listing' : 'post'}</button></div></form></section></div>}
    {toast && <div className={`toast ${toast.tone === 'info' ? 'toast-info' : ''}`}><CheckCircle2 size={17} /><span>{toast.message}</span><button onClick={() => setToast(null)}><X size={15} /></button></div>}
  </div>;
}

function ListFilterIcon() {
  return <Filter size={16} />;
}

export default App;
