const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── DATA ───────────────────────────────────────────────────────────────────

let playlists = [
  {
    id: 1,
    name: 'Chill Vibes',
    description: 'Songs to relax and unwind',
    genre: 'Lo-fi',
    image: 'https://i.imgur.com/6QKBy0H.jpeg',
  },
  {
    id: 2,
    name: 'Hype Mode',
    description: 'High energy songs',
    genre: 'Hip-hop',
    image: 'https://i.imgur.com/3QzKBy0.jpeg',
  },
  {
    id: 3,
    name: 'Study Mode',
    description: 'Focus and concentration music',
    genre: 'Classical',
    image: 'https://i.imgur.com/9QzKBy0.jpeg',
  },
];

let songs = [
  {
    id: 1,
    title: 'Sunset Lofi',
    artist: 'ChillBeats',
    album: 'Evening Tones',
    duration: 180,
    genre: 'Lo-fi',
    playlistId: 1,
    image: 'https://i.imgur.com/6QKBy0H.jpeg',
  },
  {
    id: 2,
    title: 'Run the World',
    artist: 'Beyonce',
    album: '4',
    duration: 236,
    genre: 'Pop',
    playlistId: 2,
    image: 'https://i.imgur.com/3QzKBy0.jpeg',
  },
  {
    id: 3,
    title: 'Moonlight Sonata',
    artist: 'Beethoven',
    album: 'Classics',
    duration: 300,
    genre: 'Classical',
    playlistId: 3,
    image: 'https://i.imgur.com/9QzKBy0.jpeg',
  },
  {
    id: 4,
    title: 'Neon Lights',
    artist: 'Daft Punk',
    album: 'Discovery',
    duration: 269,
    genre: 'Electronic',
    playlistId: 1,
    image: 'https://i.imgur.com/1QzKBy0.jpeg',
  },
];

// ─── ROOT ────────────────────────────────────────────────────────────────────

app.get('/', (req, res) =>
  res.json({ message: '🎵 Music Playlist Manager API is running!' })
);

// ─── PLAYLIST ENDPOINTS ──────────────────────────────────────────────────────

// GET ALL PLAYLISTS
app.get('/playlists', (req, res) => res.json(playlists));

// GET ONE PLAYLIST
app.get('/playlists/:id', (req, res) => {
  const playlist = playlists.find((p) => p.id == req.params.id);
  if (!playlist) return res.status(404).json({ message: 'Playlist not found' });
  res.json(playlist);
});

// GET ALL SONGS IN A PLAYLIST
app.get('/playlists/:id/songs', (req, res) => {
  const playlist = playlists.find((p) => p.id == req.params.id);
  if (!playlist) return res.status(404).json({ message: 'Playlist not found' });

  const playlistSongs = songs.filter((s) => s.playlistId == req.params.id);
  res.json({ playlist: playlist.name, songs: playlistSongs });
});

// CREATE PLAYLIST
// Body: { name, description, genre, image }
// image is optional — pass a URL string e.g. "https://i.imgur.com/abc123.jpg"
app.post('/playlists', (req, res) => {
  const { name, description, genre, image } = req.body;

  if (!name || !genre)
    return res.status(400).json({ message: 'name and genre are required' });

  const newPlaylist = {
    id: Date.now(),
    name,
    description: description || '',
    genre,
    image: image || '',
  };

  playlists.push(newPlaylist);
  res.status(201).json(newPlaylist);
});

// UPDATE PLAYLIST
// Body: any of { name, description, genre, image }
// To update image, pass a new URL string e.g. "https://i.imgur.com/xyz.jpg"
app.put('/playlists/:id', (req, res) => {
  const playlist = playlists.find((p) => p.id == req.params.id);
  if (!playlist) return res.status(404).json({ message: 'Playlist not found' });

  Object.assign(playlist, req.body);
  res.json(playlist);
});

// DELETE PLAYLIST
app.delete('/playlists/:id', (req, res) => {
  const index = playlists.findIndex((p) => p.id == req.params.id);
  if (index === -1)
    return res.status(404).json({ message: 'Playlist not found' });

  playlists.splice(index, 1);
  songs = songs.filter((s) => s.playlistId != req.params.id);

  res.json({ message: 'Playlist deleted' });
});

// ─── SONG ENDPOINTS ──────────────────────────────────────────────────────────

// GET ALL SONGS
app.get('/songs', (req, res) => res.json(songs));

// GET ONE SONG
app.get('/songs/:id', (req, res) => {
  const song = songs.find((s) => s.id == req.params.id);
  if (!song) return res.status(404).json({ message: 'Song not found' });
  res.json(song);
});

// CREATE SONG
// Body: { title, artist, album, duration, genre, playlistId, image }
// image is optional — pass a URL string e.g. "https://i.imgur.com/abc123.jpg"
app.post('/songs', (req, res) => {
  const { title, artist, album, duration, genre, playlistId, image } = req.body;

  if (!title || !artist)
    return res.status(400).json({ message: 'title and artist are required' });

  if (playlistId) {
    const playlistExists = playlists.find((p) => p.id == playlistId);
    if (!playlistExists)
      return res
        .status(404)
        .json({ message: 'Playlist not found. Check playlistId.' });
  }

  const newSong = {
    id: Date.now(),
    title,
    artist,
    album: album || '',
    duration: duration || null,
    genre: genre || 'General',
    playlistId: playlistId || null,
    image: image || '',
  };

  songs.push(newSong);
  res.status(201).json(newSong);
});

// UPDATE SONG
// Body: any of { title, artist, album, duration, genre, playlistId, image }
// To update image, pass a new URL string e.g. "https://i.imgur.com/xyz.jpg"
app.put('/songs/:id', (req, res) => {
  const song = songs.find((s) => s.id == req.params.id);
  if (!song) return res.status(404).json({ message: 'Song not found' });

  Object.assign(song, req.body);
  res.json(song);
});

// DELETE SONG
app.delete('/songs/:id', (req, res) => {
  const index = songs.findIndex((s) => s.id == req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Song not found' });

  songs.splice(index, 1);
  res.json({ message: 'Song deleted' });
});

// ─── BONUS / EXTRA ENDPOINTS ─────────────────────────────────────────────────

// SEARCH SONGS BY TITLE
app.get('/search', (req, res) => {
  const q = (req.query.title || '').toLowerCase();
  res.json(songs.filter((s) => s.title.toLowerCase().includes(q)));
});

// FILTER SONGS BY GENRE
app.get('/songs/genre/:genre', (req, res) =>
  res.json(
    songs.filter(
      (s) => s.genre.toLowerCase() === req.params.genre.toLowerCase()
    )
  )
);

// GET RANDOM SONG
app.get('/random-song', (req, res) =>
  res.json(songs[Math.floor(Math.random() * songs.length)])
);

// HEALTH CHECK
app.get('/health', (req, res) => res.json({ status: 'API is running 🎵' }));

// ─── START SERVER ─────────────────────────────────────────────────────────────

app.listen(PORT, () =>
  console.log(`🎵 Music Playlist API running on http://localhost:${PORT}`)
);
