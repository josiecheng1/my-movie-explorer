// TMDB v3 API key. This public demo uses the key in the browser to call TMDB.
const TMDB_API_KEY = 'b76c46722b5d4790a75623d6e8fa19df';
const form = document.querySelector('#search-form');
const queryInput = document.querySelector('#query');
const status = document.querySelector('#status');
const cards = document.querySelector('.cards');

loadPopular();
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = queryInput.value.trim();
  if (query) searchMovies(query); else loadPopular();
});

async function loadPopular() {
  status.textContent = 'Loading popular movies from TMDB…'; status.className = 'status';
  try { const data = await request('movie/popular?language=en-US&page=1'); renderResults(data.results || []); renderHero(data.results || []); status.textContent = 'Popular movies · Live from TMDB'; }
  catch (error) { showError(error.message); }
}
async function searchMovies(query) {
  status.textContent = 'Searching TMDB…'; status.className = 'status';
  try { const data = await request(`search/movie?query=${encodeURIComponent(query)}&language=en-US&page=1`); renderResults(data.results || []); status.textContent = `${data.total_results || 0} results found`; }
  catch (error) { showError(error.message); }
}
async function request(path) {
  const response = await fetch(`https://api.themoviedb.org/3/${path}&api_key=${TMDB_API_KEY}`);
  const data = await response.json(); if (!response.ok) throw new Error(data.status_message || 'TMDB request failed'); return data;
}
function renderHero(results) {
  results.slice(0, 3).forEach((movie, index) => {
    const card = document.querySelector(`[data-hero-card=\"${index}\"]`);
    if (!card) return;
    if (movie.poster_path) card.style.backgroundImage = `linear-gradient(180deg, transparent 38%, rgba(0,0,0,.82)), url('https://image.tmdb.org/t/p/w500${movie.poster_path}')`;
    const title = card.querySelector('b'); const year = card.querySelector('small');
    if (title) title.textContent = movie.title || '';
    if (year) year.textContent = movie.release_date ? movie.release_date.slice(0, 4) : '';
  });
}
function renderResults(results) {
  cards.innerHTML = '';
  if (!results.length) { cards.innerHTML = '<p class="status">No movies found.</p>'; return; }
  results.slice(0, 12).forEach((movie) => {
    const card = document.createElement('article'); card.className = 'card';
    const poster = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '';
    const image = poster ? `<div class="card-image" style="background-image:url('${poster}')"></div>` : '<div class="card-image no-poster">NO POSTER</div>';
    const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';
    card.innerHTML = `${image}<div class="card-info"><h3>${escapeHtml(movie.title || 'Untitled')}</h3><p>${year} <span>·</span> ⭐ ${(movie.vote_average || 0).toFixed(1)}</p></div>`;
    cards.appendChild(card);
  });
}
function showError(message) { status.textContent = message || 'Could not reach TMDB.'; status.className = 'status error'; }
function escapeHtml(value) { return value.replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char])); }
