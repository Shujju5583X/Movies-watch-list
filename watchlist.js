// watchlist.js
const WATCHLIST_KEY = 'my_movie_watchlist_v1';
const container = document.getElementById('watchlist-container');
const clearBtn = document.getElementById('clear-watchlist');

function getWatchlist() {
  try {
    return JSON.parse(localStorage.getItem(WATCHLIST_KEY) || '[]');
  } catch(e) {
    return [];
  }
}
function saveWatchlist(list) {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
}

function renderWatchlist() {
  const list = getWatchlist();
  container.innerHTML = '';

  if (!list.length) {
    container.innerHTML = `<p style="text-align:center; padding:40px;color:#555">Your watchlist is empty. Go add some movies! 🎬</p>`;
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'results-grid';

  list.forEach(m => {
    const card = document.createElement('article');
    card.className = 'movie-card';
    card.innerHTML = `
      <img src="${m.poster}" alt="${escapeHtml(m.title)} poster">
      <div class="card-body">
        <h3>${escapeHtml(m.title)} <small style="color:#777;font-size:12px">(${m.year})</small></h3>
        <div style="display:flex; gap:8px; justify-content:space-between; align-items:center;">
          <a class="card-btn" href="https://www.imdb.com/title/${m.imdbID}/" target="_blank" rel="noopener">IMDB</a>
          <button class="card-btn remove-btn">Remove</button>
        </div>
      </div>
    `;
    card.querySelector('.remove-btn').addEventListener('click', () => {
      removeFromWatchlist(m.imdbID);
    });
    grid.appendChild(card);
  });

  container.appendChild(grid);
}

function removeFromWatchlist(imdbID) {
  let list = getWatchlist();
  list = list.filter(m => m.imdbID !== imdbID);
  saveWatchlist(list);
  renderWatchlist();
}

clearBtn?.addEventListener('click', () => {
  if (!confirm('Clear all items from watchlist?')) return;
  saveWatchlist([]);
  renderWatchlist();
});

/* small helper */
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (s) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

renderWatchlist();
