import pkg from '../../package.json'
const queries = [
	'weather today',
	'news headlines',
	'how to cook pasta',
	'latest tech trends',
	'funny cat videos',
	'best travel destinations',
	'JavaScript tips',
	'Vue.js tutorial',
	'privacy tools',
	'sports scores'
];


let startValue = 1;
let endValue = 10;
let intervalUnit: 'second' | 'minute' = 'minute';
let intervalId: ReturnType<typeof setTimeout> | undefined;
let countdownId: ReturnType<typeof setInterval> | undefined;
let autoRun: boolean = true;

function getRandomIntervalMs() {
	let multiplier = intervalUnit === 'second' ? 1000 : 60 * 1000;
	const minMs = startValue * multiplier;
	const maxMs = endValue * multiplier;
	const interval = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
	return interval;
}

async function sendRandomQuery() {
	chrome.tabs.query({ active: true, currentWindow: true }, async function (tabs) {
		let query = '';
		let source = 'api';
		try {
			const response = await fetch('https://official-joke-api.appspot.com/random_joke');
			const data = await response.json();
			query = data.punchline || '';
		} catch (e) {
			// fallback to static queries if fetch fails
			query = queries[Math.floor(Math.random() * queries.length)];
			source = 'static';
		}
		const now = new Date();
		const dateTime = now.toLocaleString();
		console.log(`[${pkg.displayName}] Sending query at ${dateTime} (source: ${source}):`, query);
		const tab = tabs[0];
		if (tab && typeof tab.id === 'number') {
			chrome.tabs.sendMessage(tab.id, { type: 'INSERT_QUERY', query }, (response) => {
				if (chrome.runtime.lastError) {
					// Content script not found in this tab, ignore or log
					console.warn(`No content script in tab ${tab.id}:`, chrome.runtime.lastError.message);
				}
			});
		}
	});
	scheduleNextQuery();
}

function scheduleNextQuery() {
	if (!autoRun) {
		if (intervalId) clearTimeout(intervalId);
		if (countdownId) clearInterval(countdownId);
		return;
	}
	if (intervalId) clearTimeout(intervalId);
	if (countdownId) clearInterval(countdownId);
	const nextInterval = getRandomIntervalMs();
	// Log countdown every second, or every 5 seconds if unit is minute
	let countdownInterval = intervalUnit === 'second' ? 1000 : 5000;
	let totalSeconds = Math.floor(nextInterval / 1000);
	countdownId = setInterval(() => {
		if (totalSeconds > 0) {
			const now = new Date();
			const dateTime = now.toLocaleString();
			let remaining;
			if (intervalUnit === 'second') {
				remaining = `${totalSeconds} second${totalSeconds > 1 ? 's' : ''}`;
			} else {
				const min = Math.floor(totalSeconds / 60);
				const sec = totalSeconds % 60;
				remaining = `${min} minute${min !== 1 ? 's' : ''} ${sec} second${sec !== 1 ? 's' : ''}`;
			}
			console.log(`[${pkg.displayName}] Countdown at ${dateTime}: ${remaining} remaining`);
			totalSeconds -= intervalUnit === 'second' ? 1 : 5;
		} else {
			clearInterval(countdownId);
		}
	}, countdownInterval);
	intervalId = setTimeout(() => { sendRandomQuery(); }, nextInterval);
}


// Load settings from storage on startup
if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
	chrome.storage.local.get(['startValue', 'endValue', 'intervalType', 'autoRun'], (result) => {
		if (typeof result.startValue === 'number') startValue = result.startValue;
		if (typeof result.endValue === 'number') endValue = result.endValue;
		if (typeof result.intervalType === 'string') intervalUnit = result.intervalType === 'second' ? 'second' : 'minute';
		if (typeof result.autoRun === 'boolean') autoRun = result.autoRun;
		if (autoRun) scheduleNextQuery();
	});
} else {
	scheduleNextQuery();
}

// Listen for options from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
	if (request.type === 'SET_INTERVAL_RANGE') {
		startValue = Math.max(1, Number(request.start) || 1);
		endValue = Math.max(startValue, Number(request.end) || startValue);
		intervalUnit = request.unit === 'second' ? 'second' : 'minute';
		autoRun = typeof request.autoRun === 'boolean' ? request.autoRun : true;
		// Log the saved settings
		const now = new Date();
		const dateTime = now.toLocaleString();
		console.log(`[${pkg.displayName}] Save button clicked at ${dateTime}: start=${startValue}, end=${endValue}, unit=${intervalUnit}, autoRun=${autoRun}`);
		// Save settings to storage
		if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
			chrome.storage.local.set({
				startValue,
				endValue,
				intervalType: intervalUnit,
				autoRun
			}, () => {
				if (autoRun) {
					scheduleNextQuery();
				} else {
					if (intervalId) { clearTimeout(intervalId); intervalId = undefined; }
					if (countdownId) { clearInterval(countdownId); countdownId = undefined; }
				}
			});
		} else {
			if (autoRun) {
				scheduleNextQuery();
			} else {
				if (intervalId) { clearTimeout(intervalId); intervalId = undefined; }
				if (countdownId) { clearInterval(countdownId); countdownId = undefined; }
			}
		}
	}
});
