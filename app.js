const cityAliases = { bangalore: 'Bengaluru', gurgaon: 'Gurugram', delhi: 'New Delhi', 'navi mumbai': 'Mumbai' };
const cityInput = document.querySelector('#city');
const searchInput = document.querySelector('#search');
const jobList = document.querySelector('#job-list');
const countLabel = document.querySelector('#results-count');
const emptyState = document.querySelector('#empty-state');
let fresherJobs = [];

function normalizeCity(city) {
  const value = String(city || '').trim();
  return cityAliases[value.toLocaleLowerCase()] || value.replace(/\b\w/g, letter => letter.toUpperCase());
}

function isFresher(experience) {
  const text = String(experience || '').toLocaleLowerCase();
  if (text.includes('fresher') || text.includes('intern')) return true;
  const years = text.match(/\d+/g);
  return years ? Number(years[0]) <= 1 : false;
}

function cleanUrl(url) {
  try {
    const parsed = new URL(url);
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString().replace(/\/$/, '').toLocaleLowerCase();
  } catch {
    return String(url || '').split(/[?#]/)[0].replace(/\/$/, '').toLocaleLowerCase();
  }
}

function loadFreshers(jobs) {
  const seen = new Set();
  return jobs.filter(job => {
    if (!isFresher(job.experience)) return false;
    const key = [job.company, job.title, normalizeCity(job.city)].map(value => String(value || '').trim().toLocaleLowerCase()).join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(job => ({ ...job, city: normalizeCity(job.city) }))
    .sort((a, b) => String(b.posted_on || '').localeCompare(String(a.posted_on || '')));
}

function formatDate(date) {
  if (!date) return 'Recently posted';
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(parsed);
}

function render() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const city = cityInput.value;
  const filtered = fresherJobs.filter(job => {
    const matchesCity = !city || job.city === city;
    const matchesQuery = !query || `${job.title} ${job.company}`.toLocaleLowerCase().includes(query);
    return matchesCity && matchesQuery;
  });

  countLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'role' : 'roles'} to explore`;
  emptyState.hidden = filtered.length > 0;
  jobList.hidden = filtered.length === 0;
  jobList.innerHTML = filtered.map((job, index) => {
    const mark = String(job.company || '?').trim().split(/\s+/).map(word => word[0]).join('').slice(0, 2).toLocaleUpperCase();
    const url = /^https?:\/\//i.test(job.url || '') ? job.url : '#';
    return `<a class="job-card" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">
      <span class="company-mark tone-${index % 5}" aria-hidden="true">${escapeHtml(mark)}</span>
      <span class="job-main"><h3 class="job-title">${escapeHtml(job.title)}</h3><span class="job-company">${escapeHtml(job.company)}</span></span>
      <span class="job-city">${escapeHtml(job.city)}</span>
      <span class="job-meta"><span class="experience">${escapeHtml(job.experience)}</span><span class="posted">${escapeHtml(formatDate(job.posted_on))}</span></span>
      <span class="card-arrow" aria-hidden="true">↗</span>
    </a>`;
  }).join('');
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function fillCities(jobs) {
  const cities = [...new Set(jobs.map(job => job.city))].sort((a, b) => a.localeCompare(b));
  for (const city of cities) {
    const option = document.createElement('option');
    option.value = city;
    option.textContent = city;
    cityInput.append(option);
  }
}

searchInput.addEventListener('input', render);
cityInput.addEventListener('change', render);
document.querySelector('#clear-filters').addEventListener('click', () => {
  searchInput.value = '';
  cityInput.value = '';
  render();
  searchInput.focus();
});

fetch('data/jobs.json')
  .then(response => {
    if (!response.ok) throw new Error(`Could not load jobs (${response.status})`);
    return response.json();
  })
  .then(jobs => {
    fresherJobs = loadFreshers(jobs);
    fillCities(fresherJobs);
    render();
  })
  .catch(error => {
    countLabel.textContent = 'The job feed could not be loaded';
    emptyState.hidden = false;
    emptyState.querySelector('h3').textContent = 'Feed unavailable';
    emptyState.querySelector('p').textContent = 'Please try again after serving this page from a local or hosted web server.';
    jobList.hidden = true;
    console.error(error);
  });
