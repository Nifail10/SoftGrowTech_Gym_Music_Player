// SoftGrowTech Gym Music Player
// Vanilla JS Spotify-style player with ambient reactive background

const songs = [
  {
    id: 1,
    title: "Aurora Lift",
    artist: "SoundHelix",
    album: "Neon Cardio Vol. 1",
    duration: 376, // seconds (approx)
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80",
    ambientColors: [
      "rgba(29,185,84,0.72)",
      "rgba(46,196,182,0.62)",
      "rgba(52,211,153,0.6)",
    ],
  },
  {
    id: 2,
    title: "Midnight Circuit",
    artist: "SoundHelix",
    album: "Future Pulse",
    duration: 392,
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80",
    ambientColors: [
      "rgba(56,189,248,0.78)",
      "rgba(59,130,246,0.7)",
      "rgba(129,140,248,0.7)",
    ],
  },
  {
    id: 3,
    title: "Solar Run",
    artist: "SoundHelix",
    album: "Golden Hour Motion",
    duration: 405,
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&q=80",
    ambientColors: [
      "rgba(251,191,36,0.85)",
      "rgba(244,114,182,0.78)",
      "rgba(248,113,113,0.75)",
    ],
  },
  {
    id: 4,
    title: "Crimson Drive",
    artist: "SoundHelix",
    album: "Night Sprints",
    duration: 378,
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    cover:
      "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&q=80",
    ambientColors: [
      "rgba(248,113,113,0.8)",
      "rgba(248,113,181,0.8)",
      "rgba(251,146,60,0.78)",
    ],
  },
  {
    id: 5,
    title: "Electric Horizon",
    artist: "SoundHelix",
    album: "Skyline Sessions",
    duration: 410,
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    cover:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&q=80",
    ambientColors: [
      "rgba(59,130,246,0.8)",
      "rgba(45,212,191,0.82)",
      "rgba(56,189,248,0.85)",
    ],
  },
];

// DOM references
const audio = document.getElementById("audio");

const albumCover = document.getElementById("albumCover");
const albumArtWrapper = document.getElementById("albumArtWrapper");
const vinylDisc = document.getElementById("vinylDisc");

const songTitleEl = document.getElementById("songTitle");
const songArtistEl = document.getElementById("songArtist");
const songAlbumEl = document.getElementById("songAlbum");

const currentTimeEl = document.getElementById("currentTime");
const totalDurationEl = document.getElementById("totalDuration");

const progressContainer = document.getElementById("progressContainer");
const progressFill = document.getElementById("progressFill");

const playPauseBtn = document.getElementById("playPauseBtn");
const iconPlay = playPauseBtn?.querySelector(".icon-play");
const iconPause = playPauseBtn?.querySelector(".icon-pause");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");

const volumeSlider = document.getElementById("volumeSlider");
const muteBtn = document.getElementById("muteBtn");

const speakerIcon = document.getElementById("speakerIcon");
const speakerWave = document.getElementById("speakerWave");
const speakerWaveSmall = document.getElementById("speakerWaveSmall");

const likeBtn = document.getElementById("likeBtn");
const playlistList = document.getElementById("playlistList");
const playlistCountEl = document.getElementById("playlistCount");
const sortBtn = document.getElementById("sortBtn");

// Player state
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeatOne = false;
let isDraggingProgress = false;
let dragProgressValue = 0;
let previousVolume = 0.7;
let isSortedByTitle = false;

const likedSongIds = new Set();

// Utils
function formatTime(seconds) {
  if (Number.isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function updateAmbientForSong(song) {
  const [c1, c2, c3] = song.ambientColors;
  const root = document.documentElement;
  root.style.setProperty("--ambient-1", c1);
  root.style.setProperty("--ambient-2", c2);
  root.style.setProperty("--ambient-3", c3);
}

function updateLikeUi() {
  const song = songs[currentIndex];
  const liked = likedSongIds.has(song.id);
  if (!likeBtn) return;
  likeBtn.classList.toggle("liked", liked);
  likeBtn.setAttribute("aria-pressed", liked ? "true" : "false");
}

// Playlist rendering
function renderPlaylist() {
  if (!playlistList) return;
  playlistList.innerHTML = "";
  songs.forEach((song, index) => {
    const item = document.createElement("div");
    item.className = "playlist-item";
    item.dataset.index = index.toString();

    const indexEl = document.createElement("div");
    indexEl.className = "playlist-item-index";
    indexEl.textContent = String(index + 1).padStart(2, "0");

    const mainEl = document.createElement("div");
    mainEl.className = "playlist-item-main";

    const thumb = document.createElement("div");
    thumb.className = "playlist-thumb";
    const img = document.createElement("img");
    img.src = song.cover;
    img.alt = `${song.title} cover`;
    thumb.appendChild(img);

    const textWrap = document.createElement("div");
    textWrap.className = "playlist-text";

    const titleEl = document.createElement("div");
    titleEl.className = "playlist-song-title";
    titleEl.textContent = song.title;

    const artistEl = document.createElement("div");
    artistEl.className = "playlist-song-artist";
    artistEl.textContent = song.artist;

    textWrap.appendChild(titleEl);
    textWrap.appendChild(artistEl);

    mainEl.appendChild(thumb);
    mainEl.appendChild(textWrap);

    const albumEl = document.createElement("div");
    albumEl.className = "playlist-item-album";
    albumEl.textContent = song.album;

    const timeEl = document.createElement("div");
    timeEl.className = "playlist-item-time";
    const duration =
      Number.isFinite(song.duration) && song.duration > 0
        ? song.duration
        : audio.duration || 0;
    timeEl.textContent = formatTime(duration);

    item.appendChild(indexEl);
    item.appendChild(mainEl);
    item.appendChild(albumEl);
    item.appendChild(timeEl);

    item.addEventListener("click", () => {
      if (currentIndex === index) {
        // Toggle play / pause if same song
        if (isPlaying) {
          pause();
        } else {
          play();
        }
      } else {
        loadSong(index);
        play();
      }
    });

    playlistList.appendChild(item);
  });

  if (playlistCountEl) {
    playlistCountEl.textContent = `${songs.length} ${
      songs.length === 1 ? "song" : "songs"
    }`;
  }

  highlightActivePlaylistItem();
}

function highlightActivePlaylistItem() {
  if (!playlistList) return;
  const items = playlistList.querySelectorAll(".playlist-item");
  items.forEach((item) => {
    const idx = Number(item.dataset.index || 0);
    item.classList.toggle("active", idx === currentIndex);
  });
}

// Core player
function loadSong(index) {
  currentIndex = clamp(index, 0, songs.length - 1);
  const song = songs[currentIndex];

  audio.src = song.src;

  if (albumCover) {
    albumCover.src = song.cover;
    albumCover.alt = `${song.title} album cover`;
  }
  if (songTitleEl) songTitleEl.textContent = song.title;
  if (songArtistEl) songArtistEl.textContent = song.artist;
  if (songAlbumEl) songAlbumEl.textContent = song.album;

  if (totalDurationEl) {
    const duration =
      Number.isFinite(song.duration) && song.duration > 0
        ? song.duration
        : audio.duration || 0;
    totalDurationEl.textContent = formatTime(duration);
  }
  if (currentTimeEl) currentTimeEl.textContent = "0:00";
  if (progressFill) progressFill.style.width = "0%";

  updateAmbientForSong(song);
  highlightActivePlaylistItem();
  updateLikeUi();
}

function setPlayingUi(playing) {
  isPlaying = playing;
  if (iconPlay && iconPause) {
    iconPlay.style.display = playing ? "none" : "block";
    iconPause.style.display = playing ? "block" : "none";
  }
  if (albumArtWrapper) {
    albumArtWrapper.classList.toggle("is-playing", playing);
  }
  if (vinylDisc) {
    vinylDisc.classList.toggle("is-playing", playing);
  }
}

function play() {
  audio
    .play()
    .then(() => {
      setPlayingUi(true);
    })
    .catch(() => {
      // playback might fail due to autoplay restrictions
    });
}

function pause() {
  audio.pause();
  setPlayingUi(false);
}

function playPauseToggle() {
  if (isPlaying) {
    pause();
  } else {
    play();
  }
}

function nextSong() {
  if (isShuffle) {
    let nextIndex = currentIndex;
    while (songs.length > 1 && nextIndex === currentIndex) {
      nextIndex = Math.floor(Math.random() * songs.length);
    }
    loadSong(nextIndex);
    play();
    return;
  }

  const nextIndex = (currentIndex + 1) % songs.length;
  loadSong(nextIndex);
  play();
}

function prevSong() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
  loadSong(prevIndex);
  play();
}

// Progress interactions
function handleProgressPointer(event) {
  if (!progressContainer) return;
  const rect = progressContainer.getBoundingClientRect();
  const clientX =
    event.touches && event.touches.length
      ? event.touches[0].clientX
      : event.clientX;
  const offsetX = clamp(clientX - rect.left, 0, rect.width);
  const percent = rect.width ? offsetX / rect.width : 0;
  dragProgressValue = clamp(percent, 0, 1);

  if (progressFill) {
    progressFill.style.width = `${dragProgressValue * 100}%`;
  }
}

function seekToDragPosition() {
  if (!audio.duration) return;
  audio.currentTime = dragProgressValue * audio.duration;
}

// Volume
function applyVolumeSliderVisual(value) {
  const pct = clamp(value, 0, 100);
  if (volumeSlider) {
    volumeSlider.style.background = `linear-gradient(90deg, var(--accent-warm) 0%, var(--accent-warm) ${pct}%, rgba(148,163,184,0.55) ${pct}%, rgba(148,163,184,0.55) 100%)`;
  }

  if (muteBtn) {
    muteBtn.classList.toggle("muted", pct === 0 || audio.muted);
  }

  if (speakerWave && speakerWaveSmall) {
    const showWaves = !(pct === 0 || audio.muted);
    speakerWave.style.opacity = showWaves ? "1" : "0.15";
    speakerWaveSmall.style.opacity = showWaves ? "1" : "0.15";
  }
}

function handleVolumeChangeFromSlider() {
  if (!volumeSlider) return;
  const value = Number(volumeSlider.value);
  const normalized = clamp(value / 100, 0, 1);
  audio.volume = normalized;
  audio.muted = normalized === 0;
  if (!audio.muted) {
    previousVolume = normalized;
  }
  applyVolumeSliderVisual(value);
}

function toggleMute() {
  if (!volumeSlider) return;
  if (audio.muted || audio.volume === 0) {
    const vol = previousVolume || 0.7;
    audio.muted = false;
    audio.volume = vol;
    volumeSlider.value = String(Math.round(vol * 100));
    applyVolumeSliderVisual(vol * 100);
  } else {
    previousVolume = audio.volume;
    audio.muted = true;
    audio.volume = 0;
    volumeSlider.value = "0";
    applyVolumeSliderVisual(0);
  }
}

// Shuffle & repeat
function toggleShuffle() {
  isShuffle = !isShuffle;
  if (shuffleBtn) {
    shuffleBtn.classList.toggle("active", isShuffle);
  }
}

function toggleRepeat() {
  isRepeatOne = !isRepeatOne;
  audio.loop = isRepeatOne;
  if (repeatBtn) {
    repeatBtn.classList.toggle("active", isRepeatOne);
  }
}

// Like current song
function toggleLike() {
  const song = songs[currentIndex];
  if (likedSongIds.has(song.id)) {
    likedSongIds.delete(song.id);
  } else {
    likedSongIds.add(song.id);
  }
  updateLikeUi();
}

// Sorting (simple alpha sort by title / reset)
function sortPlaylistByTitle() {
  if (isSortedByTitle) {
    // reset to original order by id
    songs.sort((a, b) => a.id - b.id);
  } else {
    songs.sort((a, b) => a.title.localeCompare(b.title));
  }
  isSortedByTitle = !isSortedByTitle;

  // keep current song reference by id
  const currentId = songs[currentIndex]?.id;
  const newIndex = songs.findIndex((s) => s.id === currentId);
  currentIndex = newIndex >= 0 ? newIndex : 0;

  renderPlaylist();
  highlightActivePlaylistItem();
}

// Event bindings
function bindEvents() {
  if (playPauseBtn) playPauseBtn.addEventListener("click", playPauseToggle);
  if (prevBtn) prevBtn.addEventListener("click", prevSong);
  if (nextBtn) nextBtn.addEventListener("click", nextSong);

  if (shuffleBtn) shuffleBtn.addEventListener("click", toggleShuffle);
  if (repeatBtn) repeatBtn.addEventListener("click", toggleRepeat);

  if (likeBtn) likeBtn.addEventListener("click", toggleLike);

  if (volumeSlider) {
    volumeSlider.addEventListener("input", handleVolumeChangeFromSlider);
  }
  if (muteBtn) {
    muteBtn.addEventListener("click", toggleMute);
  }

  if (sortBtn) {
    sortBtn.addEventListener("click", sortPlaylistByTitle);
  }

  if (progressContainer) {
    const onPointerDown = (e) => {
      isDraggingProgress = true;
      handleProgressPointer(e);
    };
    const onPointerMove = (e) => {
      if (!isDraggingProgress) return;
      handleProgressPointer(e);
    };
    const onPointerUp = () => {
      if (!isDraggingProgress) return;
      isDraggingProgress = false;
      seekToDragPosition();
    };

    progressContainer.addEventListener("mousedown", onPointerDown);
    progressContainer.addEventListener("touchstart", onPointerDown, {
      passive: true,
    });
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("touchmove", onPointerMove, { passive: true });
    window.addEventListener("mouseup", onPointerUp);
    window.addEventListener("touchend", onPointerUp);
  }

  // Audio element events
  audio.addEventListener("timeupdate", () => {
    if (isDraggingProgress) return;
    if (!audio.duration) return;
    const percent = (audio.currentTime / audio.duration) * 100;
    if (progressFill) {
      progressFill.style.width = `${percent}%`;
    }
    if (currentTimeEl) {
      currentTimeEl.textContent = formatTime(audio.currentTime);
    }
    if (totalDurationEl && audio.duration) {
      totalDurationEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("loadedmetadata", () => {
    if (totalDurationEl) {
      totalDurationEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("play", () => setPlayingUi(true));
  audio.addEventListener("pause", () => setPlayingUi(false));

  audio.addEventListener("ended", () => {
    if (isRepeatOne) {
      audio.currentTime = 0;
      play();
    } else {
      nextSong();
    }
  });

  // Simple keyboard shortcuts
  document.addEventListener("keydown", (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (event.code === "Space") {
      event.preventDefault();
      playPauseToggle();
    } else if (event.code === "ArrowRight") {
      nextSong();
    } else if (event.code === "ArrowLeft") {
      prevSong();
    }
  });
}

function init() {
  // Initial audio volume
  audio.volume = previousVolume;
  if (volumeSlider) {
    volumeSlider.value = String(Math.round(previousVolume * 100));
  }
  applyVolumeSliderVisual(previousVolume * 100);

  renderPlaylist();
  loadSong(currentIndex);
  bindEvents();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
