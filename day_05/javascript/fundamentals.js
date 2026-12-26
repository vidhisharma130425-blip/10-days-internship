/**
 * Day 5 — Modern JavaScript practice notes
 *
 * This file is intentionally dependency-free and can be run as an ES module:
 *   node fundamentals.js
 */

const learner = {
  name: 'Vidhi',
  track: 'Frontend development',
  topics: ['JavaScript', 'APIs'],
};

const { name, topics: [firstTopic] } = learner;
const profile = { ...learner, completed: false };
const [primaryTopic, ...remainingTopics] = learner.topics;
const label = `${name} is studying ${firstTopic}.`;

const add = (first, second) => first + second;
const withPrefix = (prefix) => (value) => `${prefix}${value}`;
const formatTopic = withPrefix('Topic: ');

const scores = [72, 91, 84, 68];
const passedScores = scores.filter((score) => score >= 70);
const scoreLabels = passedScores.map((score) => `${score}%`);
const total = scores.reduce((sum, score) => sum + score, 0);
const firstExcellentScore = scores.find((score) => score > 90);
const hasPerfectScore = scores.some((score) => score === 100);
const allPassed = scores.every((score) => score >= 40);
const sortedScores = [...scores].sort((a, b) => b - a);

function createCounter(start = 0) {
  let count = start; // private because it lives in the closure
  return () => (count += 1);
}

const nextCount = createCounter(3);

// Callbacks, promises, async/await, and explicit error handling.
const wait = (milliseconds) => new Promise((resolve) => {
  setTimeout(resolve, milliseconds);
});

async function loadJson(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Could not load JSON:', error.message);
    throw error;
  }
}

// REST-shaped helpers. Replace the base URL with a real API when available.
const api = (baseUrl) => ({
  get: () => fetch(baseUrl).then((response) => response.json()),
  post: (body) => fetch(baseUrl, { method: 'POST', body: JSON.stringify(body) }),
  put: (id, body) => fetch(`${baseUrl}/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => fetch(`${baseUrl}/${id}`, { method: 'DELETE' }),
});

const summary = {
  label,
  profile,
  primaryTopic,
  remainingTopics,
  formattedTopic: formatTopic(primaryTopic),
  addResult: add(2, 3),
  scoreLabels,
  total,
  firstExcellentScore,
  hasPerfectScore,
  allPassed,
  sortedScores,
  nextCount: nextCount(),
  wait,
  loadJson,
  api,
};

console.log(summary);

export { add, api, createCounter, loadJson, summary, wait };

