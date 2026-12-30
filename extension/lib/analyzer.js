import {
    BRANDS, KEYWORDS, SHORTENERS, RISKY_TLDS, TWO_PART_SUFFIXES,
} from "./brands.js";
// "mail.secure.paypal.com" -> "paypal.com"
export function registrableDomain(host) {
    const parts = host.split(".");
    const lastTwo = parts.slice(-2).join(".");
    const size = TWO_PART_SUFFIXES.includes(lastTwo) ? 3 : 2;
    return parts.slice(-size).join(".");
}
// Distance de Levenshtein : nombre minimal de modifications entre a et b
export function levenshtein(a, b) {
    let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
        const current = [i];
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            current[j] = Math.min(
                previous[j] + 1,
                current[j - 1] + 1,
                previous[j - 1] + cost,
            );
        }
        previous = current;
    }
    return previous[b.length];
}
// Remplace les caractères trompeurs : "paypa1" -> "paypal"
function deobfuscate(token) {
    const base = token
        .replaceAll("0", "o").replaceAll("3", "e").replaceAll("5", "s")
        .replaceAll("rn", "m").replaceAll("vv", "w");
    return [base.replaceAll("1", "l"), base.replaceAll("1", "i")];
}
function findBrand(host) {
    const domain = registrableDomain(host);
    const official = Object.values(BRANDS).flat();
    if (official.includes(domain)) return null;
    const tokens = host.split(/[.-]/);
    for (const brand of Object.keys(BRANDS)) {
        for (const token of tokens) {
            if (token === brand || (brand.length >= 6 && token.includes(brand))) {
                return { brand, type: "usurpation" };
            }
            const variants = deobfuscate(token);
            const typo = brand.length >= 6 && levenshtein(token, brand) === 1;
            if (variants.includes(brand) || typo) {
                return { brand, type: "imitation" };
            }
        }
    }
    return null;
}
export function riskLevel(score) {
    if (score >= 60) return "élevé";
    if (score >= 30) return "moyen";
    return "faible";
}
export function analyzeUrl(rawUrl, trustedDomains = []) {
    const url = new URL(rawUrl);
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith("[");
    const domain = isIp ? host : registrableDomain(host);
    const reasons = [];
    const add = (points, text) => reasons.push({ points, text });
    if (trustedDomains.includes(domain)) {
        return { url: url.href, domain, score: 0, level: "faible", reasons };
    }
    if (isIp) add(30, "L'adresse est une IP au lieu d'un nom de domaine.");
    const match = isIp ? null : findBrand(host);
    if (match?.type === "imitation") {
        add(45, `Le domaine imite la marque « ${match.brand} ».`);
    } else if (match) {
        add(35, `Nom « ${match.brand} » sur un domaine non officiel.`);
    }
    if (host.split(".").some((p) => p.startsWith("xn--"))) {
        add(30, "Le domaine utilise des caractères spéciaux (punycode).");
    }
    if (url.username) add(25, "L'URL contient un « @ » trompeur.");
    if (url.protocol === "http:") add(20, "Connexion non chiffrée (HTTP).");
    const official = Object.values(BRANDS).flat().includes(domain);
    if (!official) {
        const text = (host + url.pathname).toLowerCase();
        const found = KEYWORDS.filter((word) => text.includes(word));
        if (found.length > 0) {
            add(
                Math.min(found.length * 10, 20),
                `Termes suspects dans l'URL : ${found.join(", ")}.`,
            );
        }
    }
    if (!isIp) {
        if (host.split(".").length - domain.split(".").length >= 3) {
            add(15, "Nombre anormal de sous-domaines.");
        }
        if (host.split("-").length > 2) add(10, "Beaucoup de tirets.");
        if (SHORTENERS.includes(domain)) add(15, "Lien raccourci.");
        if (RISKY_TLDS.includes(host.split(".").pop())) {
            add(10, "Extension de domaine souvent utilisée par des fraudeurs.");
        }
    }
    if (url.href.length > 100) add(10, "URL très longue.");
    const total = reasons.reduce((sum, r) => sum + r.points, 0);
    const score = Math.min(total, 100);
    return { url: url.href, domain, score, level: riskLevel(score), reasons };
}