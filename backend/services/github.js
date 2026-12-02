require('dotenv').config();

const CACHE_MS = 10 * 60 * 1000; // re-fetch from GitHub at most every 10 minutes
const API = 'https://api.github.com';

let cache = { at: 0, repos: null };

const excluded = () =>
    (process.env.GITHUB_EXCLUDE || '')
        .split(',')
        .map(s => s.trim().toLowerCase())
        .filter(Boolean);

// GET from the GitHub API. If the token is rejected, retry without it so an
// expired token degrades to the lower anonymous rate limit instead of an outage.
async function gh(path) {
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-backend' };
    if (process.env.GITHUB_TOKEN) {
        const res = await fetch(API + path, { headers: { ...headers, Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } });
        if (res.status !== 401) return res;
    }
    return fetch(API + path, { headers });
}

async function ghJson(path) {
    const res = await gh(path);
    if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
    return res.json();
}

// Repos the user owns or is a collaborator on.
async function ownAndCollaboratorRepos(username) {
    const repos = [];
    for (let page = 1; ; page++) {
        const batch = await ghJson(`/users/${username}/repos?type=all&sort=pushed&per_page=100&page=${page}`);
        repos.push(...batch);
        if (batch.length < 100) break;
    }
    return repos;
}

// Full names of other people's / organisations' repos the user has committed
// to or opened pull requests on. Best effort: search failures are ignored.
async function contributedRepoNames(username) {
    const names = new Set();
    const q = encodeURIComponent(`author:${username} -user:${username}`);
    try {
        const commits = await ghJson(`/search/commits?q=${q}&per_page=100`);
        commits.items.forEach(item => names.add(item.repository.full_name));
    } catch { /* rate-limited or unavailable */ }
    try {
        const prs = await ghJson(`/search/issues?q=${encodeURIComponent(`type:pr author:${username} -user:${username}`)}&per_page=100`);
        prs.items.forEach(item => names.add(item.repository_url.split('/repos/')[1]));
    } catch { /* rate-limited or unavailable */ }
    return names;
}

async function fetchRepos() {
    if (cache.repos && Date.now() - cache.at < CACHE_MS) return cache.repos;

    const username = process.env.GITHUB_USERNAME;
    if (!username) throw new Error('GITHUB_USERNAME is not set in backend/.env');

    let repos;
    try {
        repos = await ownAndCollaboratorRepos(username);
        const known = new Set(repos.map(r => r.full_name.toLowerCase()));
        const extra = [...await contributedRepoNames(username)].filter(n => !known.has(n.toLowerCase()));
        const details = await Promise.all(extra.map(n => ghJson(`/repos/${n}`).catch(() => null)));
        repos.push(...details.filter(Boolean));
    } catch (err) {
        // Serve stale data rather than an empty page if GitHub is down or rate-limited
        if (cache.repos) return cache.repos;
        throw err;
    }

    const skip = excluded();
    const filtered = repos
        .filter(r =>
            !r.fork &&
            !r.private &&
            r.full_name.toLowerCase() !== `${username}/${username}`.toLowerCase() && // profile README repo
            !skip.includes(r.name.toLowerCase()) &&
            !skip.includes(r.full_name.toLowerCase()) &&
            !(r.topics || []).includes('portfolio-hide')
        )
        .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

    cache = { at: Date.now(), repos: filtered };
    return filtered;
}

function toProject(repo) {
    const username = (process.env.GITHUB_USERNAME || '').toLowerCase();
    return {
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        owner: repo.owner.login,
        ownerType: repo.owner.type, // 'User' | 'Organization'
        role: repo.owner.login.toLowerCase() === username ? 'owner' : 'contributor',
        description: repo.description || '',
        thumbnail: `https://opengraph.githubassets.com/1/${repo.full_name}`,
        githubLink: repo.html_url,
        homepage: repo.homepage || '',
        language: repo.language || '',
        topics: repo.topics || [],
        stars: repo.stargazers_count,
        pushedAt: repo.pushed_at
    };
}

module.exports = { fetchRepos, toProject };
