const form = document.querySelector('#search-form');
const keyInput = document.querySelector('#api-key');
const queryInput = document.querySelector('#query');
const status = document.querySelector('#status');
const cards = document.querySelector('.cards');
const savedKey = localStorage.getItem('tmdb_api_key');
if (savedKey) keyInput.value = savedKey;
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const apiKey = keyInput.value.trim(); const query = queryInput.value.trim();
  if (!apiKey || !query) { status.textContent = 'Please enter both your TMDB API key and a movie title.'; status.className = 'status error'; return; }
  localStorage.setItem('tmdb_api_key', apiKey); status.textContent = 'Searching TMDB…'; status.className = 'status';
  try {
    const response = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}&language=en-US&page=1`);
    const data = await response.json(); if (!response.ok) throw new Error(data.status_message || 'TMDB request failed');
    cards.innerHTML = ''; (data.results || []).slice(0, 6).forEach((movie) => {
      const card = document.createElement('article'); card.className = 'card';
      const poster = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '';
      const image = poster ? `<div class="card-image" style="background:url('${poster}') center/cover"></div>` : '<div class="card-image dune">NO POSTER</div>';
      const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';
      card.innerHTML = `${image}<div><h3>${escapeHtml(movie.title || 'Untitled')}</h3><p>${year} · ⭐ ${(movie.vote_average || 0).toFixed(1)}</p></div>`; cards.appendChild(card);
    }); status.textContent = `${data.total_results || 0} results found.`;
  } catch (error) { status.textContent = error.message || 'Could not reach TMDB.'; status.className = 'status error'; }
});
function escapeHtml(value) { return value.replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char])); }
