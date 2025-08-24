// Fetch the songs from the backend
let songs = [];
fetch('/api/songs')
    .then(response => response.json())
    .then(data => {
        songs = data;
        renderPlaylist(songs);
        // Load the first song but keep it paused by default
        playSong(0);
        pauseAudio();
        updateVolumeSliderBackground();
    })
    .catch(error => console.error('Error fetching songs:', error));


const audioPlayer = new Audio();
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const volumeSlider = document.getElementById('volume-slider');
const currentSongTitle = document.getElementById('current-song-title');
const currentSongArtist = document.getElementById('current-song-artist');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const playlistEl = document.getElementById('playlist');
const searchInput = document.getElementById('search-input');

let currentSongIndex = 0;
let isPlaying = false;

// Render playlist items to the UI
function renderPlaylist(filteredSongs) {
    playlistEl.innerHTML = '';
    filteredSongs.forEach((song) => {
        const li = document.createElement('li');
        li.className = 'list-group-item playlist-item d-flex justify-content-between align-items-center';
        li.setAttribute('data-index', songs.findIndex(s => s.id === song.id));
        li.innerHTML = `
            <div>
                <div class="fw-bold">${song.title}</div>
                <div class="text-muted small">${song.artist}</div>
            </div>
        `;
        li.addEventListener('click', () => {
            const originalIndex = songs.findIndex(s => s.id === song.id);
            playSong(originalIndex);
        });
        playlistEl.appendChild(li);
    });
    updatePlaylistActiveState();
}

// Highlight the active song in the playlist
function updatePlaylistActiveState() {
    const playlistItems = document.querySelectorAll('.playlist-item');
    playlistItems.forEach((item) => {
        item.classList.remove('active');
        if (parseInt(item.getAttribute('data-index')) === currentSongIndex) {
            item.classList.add('active');
        }
    });
}

// Load and play a song by index
function playSong(index) {
    currentSongIndex = index;
    const song = songs[currentSongIndex];
    audioPlayer.src = song.src;
    currentSongTitle.textContent = song.title;
    currentSongArtist.textContent = song.artist;
    playAudio();
    updatePlaylistActiveState();
}

// Start playback and update button state
function playAudio() {
    audioPlayer.play();
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    playBtn.classList.add('playing');
    isPlaying = true;
}

// Pause playback and update button state
function pauseAudio() {
    audioPlayer.pause();
    playBtn.innerHTML = '<i class="fas fa-play"></i>';
    playBtn.classList.remove('playing');
    isPlaying = false;
}

// Update volume slider background to show current volume level
function updateVolumeSliderBackground() {
    const value = (volumeSlider.value - volumeSlider.min) / (volumeSlider.max - volumeSlider.min) * 100;
    volumeSlider.style.background = `linear-gradient(to right, #6a00f4 0%, #2575fc ${value}%, #4a4e69 ${value}%, #4a4e69 100%)`;
}

// Controls
playBtn.addEventListener('click', () => {
    isPlaying ? pauseAudio() : playAudio();
});

nextBtn.addEventListener('click', () => {
    currentSongIndex = (currentSongIndex + 1) % songs.length;
    playSong(currentSongIndex);
});

prevBtn.addEventListener('click', () => {
    currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
    playSong(currentSongIndex);
});

// Volume
volumeSlider.addEventListener('input', (e) => {
    audioPlayer.volume = e.target.value;
    updateVolumeSliderBackground();
});

// Progress + time display
audioPlayer.addEventListener('timeupdate', () => {
    const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
    progressFill.style.width = `${progress}%`;
    currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
});

// Auto play next song when current ends
audioPlayer.addEventListener('ended', () => {
    nextBtn.click();
});

// Show song duration when metadata is loaded
audioPlayer.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audioPlayer.duration);
});

// Allow scrubbing via progress bar click
progressBar.addEventListener('click', (e) => {
    const width = progressBar.clientWidth;
    const clickX = e.offsetX;
    audioPlayer.currentTime = (clickX / width) * audioPlayer.duration;
});

// Filter playlist with live search
searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredSongs = songs.filter(song =>
        song.title.toLowerCase().includes(searchTerm) ||
        song.artist.toLowerCase().includes(searchTerm)
    );
    renderPlaylist(filteredSongs);
});


// Convert seconds into m:ss format
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}