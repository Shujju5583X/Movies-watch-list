// index.js
const API_KEY = "63255e3f"; // <-- replace with your OMDb API key
const resultsArea = document.getElementById('results-area');
const searchBtn = document.getElementById('search-btn');
const searchInput = document.getElementById('search-input');
const toast = document.getElementById('toast');

searchBtn.addEventListener('click', () => performSearch());
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') performSearch();
});

function showToast(msg, ms = 2000) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), ms);
}

async function performSearch() {
  const q = searchInput.value.trim();
  resultsArea.innerHTML = '';
  if (!q) {
    showToast('Type a movie name to search');
    return;
  }

  showToast('Searching...');
  try {
    const movies = await fetchMoviesByQuery(q);
    renderResults(movies);
    if (!movies || movies.length === 0) {
      showToast('No results found', 2500);
    } else {
      showToast(`Found ${movies.length} result(s)`, 1400);
    }
  } catch (err) {
    console.error(err);
    showToast('Search failed — check console', 2500);
  }
}

async function fetchMoviesByQuery(query) {
  // If API_KEY not set, return mock data so UI can be tested offline
  if (!API_KEY || API_KEY === 'YOUR_OMDB_API_KEY') {
    console.warn('OMDb API key not set; using mock data');
    return mockResults(query);
  }

  const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query)}&type=movie&page=1`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.Response === "True") {
    // data.Search is an array of basic movie objects (Title, Year, imdbID, Type, Poster)
    // For each result, fetch full details (optional) — but to reduce calls we can use what we have
    return data.Search.map(item => ({
      title: item.Title,
      year: item.Year,
      imdbID: item.imdbID,
      poster: item.Poster !== "N/A" ? item.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'
    }));
  } else {
    return [];
  }
}

function renderResults(movies) {
  const container = document.createElement('div');
  container.className = 'results-grid';

  for (const m of movies) {
    const card = document.createElement('article');
    card.className = 'movie-card';
    card.innerHTML = `
      <img src="${m.poster}" alt="${escapeHtml(m.title)} poster">
      <div class="card-body">
        <h3>${escapeHtml(m.title)} <small style="color:#777;font-size:12px">(${m.year})</small></h3>
        <div class="card-actions">
          <button class="card-btn add-btn">+ Add</button>
          <a class="card-btn" href="https://www.imdb.com/title/${m.imdbID}/" target="_blank" rel="noopener">IMDB</a>
        </div>
      </div>
    `;
    // add listener for add button
    card.querySelector('.add-btn').addEventListener('click', () => {
      addToWatchlist(m);
    });

    container.appendChild(card);
  }

  resultsArea.appendChild(container);
}

/* Simple localStorage watchlist functions */
const WATCHLIST_KEY = 'my_movie_watchlist_v1';

function getWatchlist() {
  try {
    return JSON.parse(localStorage.getItem(WATCHLIST_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

function saveWatchlist(list) {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
}

function addToWatchlist(movie) {
  const list = getWatchlist();
  if (list.some(m => m.imdbID === movie.imdbID)) {
    showToast('Already in watchlist');
    return;
  }
  list.push(movie);
  saveWatchlist(list);
  showToast('Added to watchlist');
}

/* small helper */
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (s) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

/* Mock results if API key missing — very small sample */
function mockResults(query) {
  const library = [
    { title: 'Inception', year: '2010', imdbID: 'tt1375666', poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjY3MF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg' },
    { title: 'Interstellar', year: '2014', imdbID: 'tt0816692', poster: 'https://m.media-amazon.com/images/M/MV5BMjIxNTU4MzY3Nl5BMl5BanBnXkFtZTgwNjQ0NjE3MjE@._V1_SX300.jpg' },
    { title: 'The Prestige', year: '2006', imdbID: 'tt0482571', poster: 'https://m.media-amazon.com/images/M/MV5BMjA4NDY0NjM5NF5BMl5BanBnXkFtZTcwODk1NDU2Mw@@._V1_SX300.jpg' },
  ];
  return library.filter(m => m.title.toLowerCase().includes(query.toLowerCase()));
}
