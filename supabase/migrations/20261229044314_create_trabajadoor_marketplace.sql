/*
# Create Trabajadoor marketplace foundation

1. New Tables
- `profiles` stores worker and employer identity cards, skills, work history, and contact details.
- `posts` stores public social feed posts, quick gigs, and group discussions.
- `comments` stores conversation replies on public posts.
- `jobs` stores structured employment opportunities and application instructions.
- `groups` stores local and industry employment communities.
- `group_members` stores public demo membership records for community counts.
- `conversations` stores public demo conversation previews between workers and employers.
- `messages` stores messages inside those conversations.

2. Important Columns
- All content has a UUID id and creation timestamp.
- Posts can reference a profile and group, and keep a denormalized like count for fast feed rendering.
- Jobs include pay, location, shift, work type, experience, requirements, description, and application method.
- Profiles support both `worker` and `employer` account types without requiring authentication in this visual-first demo.

3. Security
- Row level security is enabled on every new table.
- This first demo is intentionally public/shared so the no-sign-in frontend can browse and create sample content.
- Separate SELECT, INSERT, UPDATE, and DELETE policies are granted to `anon` and `authenticated` for each table.
- Data API grants are limited to the operations used by the frontend.

4. Seed Data
- Adds clearly labeled demonstration profiles, posts, jobs, groups, and conversations.
- Seed rows use stable ids and `ON CONFLICT DO NOTHING` so the migration can be safely replayed.
- Seed content is fictional demonstration data and must not be treated as genuine employment offers.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_type text NOT NULL CHECK (account_type IN ('worker', 'employer')),
  name text NOT NULL,
  avatar_url text,
  location text NOT NULL,
  bio text,
  skills text[] NOT NULL DEFAULT '{}',
  experience text,
  interests text[] NOT NULL DEFAULT '{}',
  resume_url text,
  contact_email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  location text NOT NULL,
  description text NOT NULL,
  member_count integer NOT NULL DEFAULT 0 CHECK (member_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  group_id uuid REFERENCES groups(id) ON DELETE SET NULL,
  post_type text NOT NULL CHECK (post_type IN ('community', 'hiring', 'gig')),
  body text NOT NULL,
  image_url text,
  likes_count integer NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  author_avatar_url text,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  title text NOT NULL,
  company_name text NOT NULL,
  pay_label text NOT NULL,
  location text NOT NULL,
  hours_label text NOT NULL,
  shift text NOT NULL CHECK (shift IN ('day', 'night', 'flexible')),
  employment_type text NOT NULL CHECK (employment_type IN ('full-time', 'part-time', 'temporary', 'permanent')),
  industry text NOT NULL,
  experience_required text NOT NULL,
  description text NOT NULL,
  requirements text[] NOT NULL DEFAULT '{}',
  application_method text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  member_label text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_name text NOT NULL,
  participant_role text NOT NULL,
  participant_avatar_url text,
  last_message text NOT NULL,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_name text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS posts_created_at_idx ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS jobs_created_at_idx ON jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS jobs_location_idx ON jobs(location);
CREATE INDEX IF NOT EXISTS comments_post_id_idx ON comments(post_id);
CREATE INDEX IF NOT EXISTS messages_conversation_id_idx ON messages(conversation_id);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles, groups, posts, comments, jobs, group_members, conversations, messages TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read profiles" ON profiles;
CREATE POLICY "Public can read profiles" ON profiles FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create profiles" ON profiles;
CREATE POLICY "Public can create profiles" ON profiles FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update profiles" ON profiles;
CREATE POLICY "Public can update profiles" ON profiles FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete profiles" ON profiles;
CREATE POLICY "Public can delete profiles" ON profiles FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read groups" ON groups;
CREATE POLICY "Public can read groups" ON groups FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create groups" ON groups;
CREATE POLICY "Public can create groups" ON groups FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update groups" ON groups;
CREATE POLICY "Public can update groups" ON groups FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete groups" ON groups;
CREATE POLICY "Public can delete groups" ON groups FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read posts" ON posts;
CREATE POLICY "Public can read posts" ON posts FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create posts" ON posts;
CREATE POLICY "Public can create posts" ON posts FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update posts" ON posts;
CREATE POLICY "Public can update posts" ON posts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete posts" ON posts;
CREATE POLICY "Public can delete posts" ON posts FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read comments" ON comments;
CREATE POLICY "Public can read comments" ON comments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create comments" ON comments;
CREATE POLICY "Public can create comments" ON comments FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update comments" ON comments;
CREATE POLICY "Public can update comments" ON comments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete comments" ON comments;
CREATE POLICY "Public can delete comments" ON comments FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read jobs" ON jobs;
CREATE POLICY "Public can read jobs" ON jobs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create jobs" ON jobs;
CREATE POLICY "Public can create jobs" ON jobs FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update jobs" ON jobs;
CREATE POLICY "Public can update jobs" ON jobs FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete jobs" ON jobs;
CREATE POLICY "Public can delete jobs" ON jobs FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read group members" ON group_members;
CREATE POLICY "Public can read group members" ON group_members FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create group members" ON group_members;
CREATE POLICY "Public can create group members" ON group_members FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update group members" ON group_members;
CREATE POLICY "Public can update group members" ON group_members FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete group members" ON group_members;
CREATE POLICY "Public can delete group members" ON group_members FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read conversations" ON conversations;
CREATE POLICY "Public can read conversations" ON conversations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create conversations" ON conversations;
CREATE POLICY "Public can create conversations" ON conversations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update conversations" ON conversations;
CREATE POLICY "Public can update conversations" ON conversations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete conversations" ON conversations;
CREATE POLICY "Public can delete conversations" ON conversations FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read messages" ON messages;
CREATE POLICY "Public can read messages" ON messages FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create messages" ON messages;
CREATE POLICY "Public can create messages" ON messages FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update messages" ON messages;
CREATE POLICY "Public can update messages" ON messages FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete messages" ON messages;
CREATE POLICY "Public can delete messages" ON messages FOR DELETE TO anon, authenticated USING (true);

INSERT INTO profiles (id, account_type, name, avatar_url, location, bio, skills, experience, interests, contact_email)
VALUES
  ('a9c941d5-2f1c-4b33-9d6a-111111111111', 'employer', 'Desert Shift Logistics', '/00173323-85CB-472B-AA7D-0F897B3F6000.png', 'El Paso, TX', 'Sample logistics team connecting dependable people with steady warehouse work.', ARRAY['Warehouse', 'Inventory', 'Shipping'], 'Growing team', ARRAY['Hiring locally'], 'sample@trabajadoor.demo'),
  ('a9c941d5-2f1c-4b33-9d6a-222222222222', 'worker', 'Maya Rodriguez', '/9702F3C3-702A-4CA2-A245-A214BCF0BF73.png', 'El Paso, TX', 'Sample worker profile for the Trabajadoor demo.', ARRAY['Forklift', 'Inventory', 'Team lead'], '4 years warehouse experience', ARRAY['Day shift', 'Full-time'], null),
  ('a9c941d5-2f1c-4b33-9d6a-333333333333', 'employer', 'Mesa Verde Kitchens', '/00173323-85CB-472B-AA7D-0F897B3F6000.png', 'El Paso, TX', 'Sample hospitality employer profile.', ARRAY['Hospitality', 'Training'], 'Local restaurant group', ARRAY['Service team'], 'sample@trabajadoor.demo')
ON CONFLICT (id) DO NOTHING;

INSERT INTO groups (id, name, category, location, description, member_count)
VALUES
  ('b9c941d5-2f1c-4b33-9d6a-111111111111', 'El Paso Jobs', 'Local', 'El Paso, TX', 'Local leads, hiring events, and practical job-search support.', 1284),
  ('b9c941d5-2f1c-4b33-9d6a-222222222222', 'Warehouse Workers', 'Industry', 'El Paso, TX', 'Tips, shift swaps, certifications, and warehouse opportunities.', 846),
  ('b9c941d5-2f1c-4b33-9d6a-333333333333', 'Construction Crew', 'Industry', 'El Paso, TX', 'A space for tradespeople, site crews, and construction employers.', 592),
  ('b9c941d5-2f1c-4b33-9d6a-444444444444', 'Restaurant Workers', 'Industry', 'El Paso, TX', 'Connect with local kitchen, service, and hospitality teams.', 417)
ON CONFLICT (id) DO NOTHING;

INSERT INTO posts (id, author_profile_id, group_id, post_type, body, image_url, likes_count, created_at)
VALUES
  ('c9c941d5-2f1c-4b33-9d6a-111111111111', 'a9c941d5-2f1c-4b33-9d6a-111111111111', 'b9c941d5-2f1c-4b33-9d6a-222222222222', 'hiring', 'Sample opportunity: our warehouse team is building a reliable day-shift crew in east El Paso. Know someone who is ready for a steady next step?', 'https://images.pexels.com/photos/4487383/pexels-photo-4487383.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 34, now() - interval '2 hours'),
  ('c9c941d5-2f1c-4b33-9d6a-222222222222', 'a9c941d5-2f1c-4b33-9d6a-222222222222', 'b9c941d5-2f1c-4b33-9d6a-111111111111', 'community', 'What is the best way to talk about transferable skills when applying outside your usual industry? Sharing what has worked for me.', null, 18, now() - interval '5 hours'),
  ('c9c941d5-2f1c-4b33-9d6a-333333333333', 'a9c941d5-2f1c-4b33-9d6a-333333333333', 'b9c941d5-2f1c-4b33-9d6a-444444444444', 'gig', 'Sample quick gig: looking for a weekend prep cook to help with a private event. Clear schedule, paid at the end of the shift.', 'https://images.pexels.com/photos/13971183/pexels-photo-13971183.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 11, now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

INSERT INTO jobs (id, employer_profile_id, title, company_name, pay_label, location, hours_label, shift, employment_type, industry, experience_required, description, requirements, application_method, created_at)
VALUES
  ('d9c941d5-2f1c-4b33-9d6a-111111111111', 'a9c941d5-2f1c-4b33-9d6a-111111111111', 'Warehouse Associate', 'Desert Shift Logistics', '$18–$21 / hour', 'East El Paso', 'Mon–Fri · 7:00 AM–3:30 PM', 'day', 'full-time', 'Warehouse & logistics', '1+ year preferred', 'Sample listing for demonstrating the Trabajadoor marketplace. Help receive, organize, and ship inventory with a supportive local crew.', ARRAY['Reliable transportation', 'Lift up to 50 lbs', 'Safety-first mindset'], 'Message employer', now() - interval '3 hours'),
  ('d9c941d5-2f1c-4b33-9d6a-222222222222', 'a9c941d5-2f1c-4b33-9d6a-333333333333', 'Prep Cook', 'Mesa Verde Kitchens', '$16–$19 / hour', 'Central El Paso', 'Tue–Sat · 3:00 PM–10:00 PM', 'night', 'part-time', 'Restaurant & hospitality', 'No experience required', 'Sample restaurant role for the demo. Prep fresh ingredients, keep stations organized, and learn from an experienced kitchen team.', ARRAY['Food handler card within 30 days', 'Comfortable standing', 'Team player'], 'Apply by message', now() - interval '8 hours'),
  ('d9c941d5-2f1c-4b33-9d6a-333333333333', 'a9c941d5-2f1c-4b33-9d6a-111111111111', 'Inventory Count Specialist', 'Desert Shift Logistics', '$22 / hour', 'West El Paso', 'Sat–Sun · 6:00 AM–2:00 PM', 'day', 'temporary', 'Warehouse & logistics', 'Detail-oriented', 'Sample weekend gig for validating the job filters. Count and reconcile inventory for a short-term seasonal project.', ARRAY['Basic math skills', 'Attention to detail', 'Weekend availability'], 'Message employer', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, post_id, author_name, author_avatar_url, body, created_at)
VALUES
  ('e9c941d5-2f1c-4b33-9d6a-111111111111', 'c9c941d5-2f1c-4b33-9d6a-111111111111', 'Maya Rodriguez', '/9702F3C3-702A-4CA2-A245-A214BCF0BF73.png', 'This kind of schedule is exactly what many people in the group have been asking for.', now() - interval '1 hour'),
  ('e9c941d5-2f1c-4b33-9d6a-222222222222', 'c9c941d5-2f1c-4b33-9d6a-222222222222', 'Carlos M.', null, 'Lead with the result you created, then explain the skill behind it. It makes a big difference.', now() - interval '3 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO conversations (id, participant_name, participant_role, participant_avatar_url, last_message, last_message_at)
VALUES
  ('f9c941d5-2f1c-4b33-9d6a-111111111111', 'Desert Shift Logistics', 'Employer', '/00173323-85CB-472B-AA7D-0F897B3F6000.png', 'Thanks for reaching out. Are you available for a quick chat?', now() - interval '18 minutes'),
  ('f9c941d5-2f1c-4b33-9d6a-222222222222', 'Maya Rodriguez', 'Worker', '/9702F3C3-702A-4CA2-A245-A214BCF0BF73.png', 'I can share my availability for next week.', now() - interval '2 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO messages (id, conversation_id, sender_name, body, created_at)
VALUES
  ('a0c941d5-2f1c-4b33-9d6a-111111111111', 'f9c941d5-2f1c-4b33-9d6a-111111111111', 'Desert Shift Logistics', 'Thanks for reaching out. Are you available for a quick chat?', now() - interval '18 minutes'),
  ('a0c941d5-2f1c-4b33-9d6a-222222222222', 'f9c941d5-2f1c-4b33-9d6a-222222222222', 'Maya Rodriguez', 'I can share my availability for next week.', now() - interval '2 hours')
ON CONFLICT (id) DO NOTHING;