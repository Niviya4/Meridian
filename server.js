const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'meridian_secret_key_2026_change_in_production';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── IN-MEMORY DB (replace with MongoDB/PostgreSQL in production) ──
const db = {
  users: [],
  posts: [
    {
      id: 1, authorId: 0, authorName: 'Priya Mehta', authorAvatar: '🌸',
      category: 'Life & Thoughts', title: 'The Morning I Decided to Slow Down',
      excerpt: 'It was a Tuesday, unremarkable in every way, until I looked up from my phone and saw the light...',
      content: `It was a Tuesday, unremarkable in every way, until I looked up from my phone and saw the light falling through the kitchen window the way it hadn't in years. Dust motes spinning in the orange warmth of early morning.\n\nI live in Chennai, and the city doesn't exactly encourage stillness. But that morning I walked to the Besant Nagar beach without earphones. I watched a man teach his daughter to fly a kite. An old woman collecting shells, methodical and content.\n\nThat's why I write here. Not for reach or follows. But because putting words to ordinary moments makes them extraordinary.`,
      likes: 48, comments: 12, date: '2026-05-18', emoji: '🌄', bg: 'deep-blue', readTime: 4
    },
    {
      id: 2, authorId: 0, authorName: 'Arjun Rao', authorAvatar: '👨‍🍳',
      category: 'Food & Recipes', title: "My Grandmother's Secret Rasam",
      excerpt: 'Three generations, one bowl of comfort. The recipe nobody wrote down but everyone knew by heart.',
      content: `My paati never wrote it down. She didn't need to — it lived in her hands, in the way she measured tamarind by intuition and adjusted heat by the sound of the mustard seeds.\n\nRasam isn't just a dish in our family. It's a ritual. When someone is sick: rasam. First cold day of the year: rasam. After a long journey, before a big decision — rasam.\n\nAfter she passed, we tried to reconstruct it. My mother, my aunts, and I crowded around her kitchen trying to reverse-engineer a love language. We got close. But never exactly right. And maybe that's okay. Maybe the missing 5% is her.`,
      likes: 93, comments: 31, date: '2026-05-16', emoji: '🍜', bg: 'violet', readTime: 3
    },
    {
      id: 3, authorId: 0, authorName: 'Meera Pillai', authorAvatar: '🧳',
      category: 'Travel', title: 'Lost in Coorg Without a Map',
      excerpt: 'No signal, no directions, just coffee estates and unexpected kindness from strangers.',
      content: `The signal dropped somewhere on the Madikeri–Virajpet road. Google Maps loaded a cheerful blank page, and for a moment I felt something close to panic. Then something else — relief.\n\nI'd been driving for two hours through coffee estates that smelled like a dream someone was having. The mist sat low and possessive over the hills.\n\nThat evening, I sat on the verandah with a cup of the estate's own coffee and watched the fireflies arrive one by one. I had no idea where I was. I knew exactly where I needed to be.`,
      likes: 67, comments: 18, date: '2026-05-14', emoji: '🏔️', bg: 'forest', readTime: 5
    },
    {
      id: 4, authorId: 0, authorName: 'Shruti Nair', authorAvatar: '💆',
      category: 'Wellness', title: 'I Journaled Every Day for a Year',
      excerpt: 'Honesty, discomfort, and small breakthroughs — what a daily writing habit actually looks like.',
      content: `January 1st is a lie we tell ourselves every year. I know this. And yet, on January 1st last year, I bought a notebook — dark cover, unlined — and told myself: one page, every day, no matter what.\n\nThe first few weeks were embarrassingly superficial. "Had dal rice for lunch. It was fine." But then something shifted. By February, I was writing about things I hadn't spoken aloud in years.\n\nBy month four, the journal became a mirror. By month seven, a conversation with myself I'd been avoiding for a decade.`,
      likes: 112, comments: 44, date: '2026-05-19', emoji: '🧘', bg: 'crimson', readTime: 6
    },
    {
      id: 5, authorId: 0, authorName: 'Vijay Kumar', authorAvatar: '🎨',
      category: 'Arts & Culture', title: "Chennai's Street Art Scene",
      excerpt: 'Walls across the city are becoming canvases for stories long left untold.',
      content: `Walk down certain streets in Mylapore or Nungambakkam and you'll find something the city has been building quietly for years — walls that have something to say.\n\nChennai's street art movement isn't new, but it's found a new confidence. Young artists are covering compound walls with faces from Carnatic music history, Tamil literature, everyday street life.\n\n"We're writing letters to the city," one of them told me. "We don't know if the city writes back. But we keep writing."`,
      likes: 78, comments: 22, date: '2026-05-17', emoji: '🎭', bg: 'deep-blue', readTime: 4
    },
    {
      id: 6, authorId: 0, authorName: 'Aditya Bose', authorAvatar: '💻',
      category: 'Tech & Science', title: 'What If the Internet Was Slower on Purpose?',
      excerpt: 'A thought experiment on digital pace, attention, and what we might rediscover.',
      content: `Imagine a version of the internet where pages took three seconds to load, by design. Where notifications arrived in batches, twice a day, like letters.\n\nWe built the internet fast because fast was better. More page views, more engagement, more revenue. Speed became the one metric nobody questioned. But speed also made impatience a reflex.\n\nWhat would we write if we knew our readers would sit with it? What would we read if we couldn't skim? I don't know if slower is better. But I suspect it's richer.`,
      likes: 55, comments: 19, date: '2026-05-15', emoji: '🌐', bg: 'violet', readTime: 5
    }
  ],
  nextPostId: 7,
  nextUserId: 1
};

// ── AUTH MIDDLEWARE ──
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ── AUTH ROUTES ──
app.post('/api/signup', async (req, res) => {
  const { name, email, password, bio } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (db.users.find(u => u.email === email)) return res.status(409).json({ error: 'Email already registered' });
  const hash = await bcrypt.hash(password, 10);
  const user = { id: db.nextUserId++, name, email, password: hash, bio: bio || '', avatar: name[0].toUpperCase(), joined: new Date().toISOString(), followers: 0, following: 0 };
  db.users.push(user);
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar } });
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' });
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar } });
});

app.get('/api/me', authMiddleware, (req, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar });
});

// ── POSTS ROUTES ──
app.get('/api/posts', (req, res) => {
  const { category, search } = req.query;
  let posts = [...db.posts].sort((a, b) => b.id - a.id);
  if (category && category !== 'all') posts = posts.filter(p => p.category === category);
  if (search) posts = posts.filter(p => p.title.toLowerCase().includes(search.toLowerCase()) || p.content.toLowerCase().includes(search.toLowerCase()));
  res.json(posts.map(p => ({ ...p, content: undefined })));
});

app.get('/api/posts/:id', (req, res) => {
  const post = db.posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
});

app.post('/api/posts', authMiddleware, (req, res) => {
  const { title, content, excerpt, category, emoji } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
  const bgs = ['deep-blue', 'violet', 'forest', 'crimson'];
  const post = {
    id: db.nextPostId++,
    authorId: req.user.id,
    authorName: req.user.name,
    authorAvatar: req.user.name[0].toUpperCase(),
    category: category || 'Life & Thoughts',
    title, content,
    excerpt: excerpt || content.slice(0, 120) + '...',
    likes: 0, comments: 0,
    date: new Date().toISOString().split('T')[0],
    emoji: emoji || '✍️',
    bg: bgs[Math.floor(Math.random() * bgs.length)],
    readTime: Math.max(1, Math.ceil(content.split(' ').length / 200))
  };
  db.posts.push(post);
  res.json(post);
});

app.post('/api/posts/:id/like', authMiddleware, (req, res) => {
  const post = db.posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found' });
  post.likes++;
  res.json({ likes: post.likes });
});

app.delete('/api/posts/:id', authMiddleware, (req, res) => {
  const idx = db.posts.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Post not found' });
  if (db.posts[idx].authorId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  db.posts.splice(idx, 1);
  res.json({ success: true });
});

app.get('/api/stats', (req, res) => {
  res.json({ users: db.users.length + 12000, posts: db.posts.length + 48000, reads: 200000 });
});

// ── SERVE FRONTEND ──
app.get('/{*path}', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`\n🌿 Bloom server running at http://localhost:${PORT}\n`));
