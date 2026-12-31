import { analyzeUrl, riskLevel } from "../lib/analyzer.js";
import { checkThreats } from "../lib/safebrowsing.js";
const COLORS = { "faible": "#2e7d32", "moyen": "#ef6c00", "élevé": "#c62828" };
async function analyze(rawUrl) {
    const settings = await chrome.storage.local.get({
        apiKey: "", useBackend: false, trusted: [],
    });
    const result = analyzeUrl(rawUrl, settings.trusted);
    const threats = await checkThreats(rawUrl, settings);
    result.googleFlag = Boolean(threats?.length);
    result.apiChecked = threats !== null;
    if (result.googleFlag) {
        result.score = 100;
        result.level = riskLevel(100);
        result.reasons.unshift({
            points: 100,
            text: "Ce site est peut-être dangereux (liste Google Safe Browsing).",
        });
    }
    return result;
}
async function handlePage(rawUrl, tabId) {
    const result = await analyze(rawUrl);
    await chrome.storage.session.set({ [`tab:${tabId}`]: result });
    await chrome.action.setBadgeText({
        tabId, text: result.level === "faible" ? "" : "!",
    });
    await chrome.action.setBadgeBackgroundColor({
        tabId, color: COLORS[result.level],
    });
    return result;
}
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    let job;
    if (message.type === "PAGE" && sender.tab) {
        job = handlePage(sender.url, sender.tab.id);
    } else if (message.type === "MANUAL") {
        job = analyze(message.url);
    } else {
        return false;
    }
    job.then(sendResponse).catch((error) => sendResponse({ error: error.message }));
    return true; // la réponse arrivera plus tard (asynchrone)
});
chrome.tabs.onRemoved.addListener((tabId) => {
    chrome.storage.session.remove(`tab:${tabId}`);
});