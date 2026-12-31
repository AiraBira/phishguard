const API = "https://safebrowsing.googleapis.com/v5/urls:search";
const BACKEND = "http://127.0.0.1:5000/check";
// On n'envoie ni les paramètres (?...) ni l'ancre (#...)
export function cleanUrl(rawUrl) {
    const url = new URL(rawUrl);
    return url.origin + url.pathname;
}
async function askGoogle(url, apiKey) {
    const params = new URLSearchParams({ key: apiKey, urls: url, alt: "json" });
    const response = await fetch(`${API}?${params}`);
    if (!response.ok) throw new Error(`Safe Browsing : ${response.status}`);
    return response.json();
}
async function askBackend(url) {
    const response = await fetch(BACKEND, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
    });
    if (!response.ok) throw new Error(`Backend : ${response.status}`);
    return response.json();
}
// Renvoie la liste des menaces connues, ou null si la vérification est
// désactivée ou impossible
export async function checkThreats(rawUrl, settings) {
    const url = cleanUrl(rawUrl);
    const cacheKey = `sb:${url}`;
    const cached = (await chrome.storage.session.get(cacheKey))[cacheKey];
    if (cached && cached.expires > Date.now()) return cached.threats;
    let data;
    try {
        if (settings.useBackend) data = await askBackend(url);
        else if (settings.apiKey) data = await askGoogle(url, settings.apiKey);
        else return null;
    } catch (error) {
        console.warn(error);
        return null;
    }
    const threats = (data.threats ?? []).flatMap((t) => t.threatTypes);
    const seconds = parseFloat(data.cacheDuration ?? "300");
    await chrome.storage.session.set({
        [cacheKey]: { threats, expires: Date.now() + seconds * 1000 },
    });
    return threats;
}