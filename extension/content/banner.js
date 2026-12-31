// S'exécute dans chaque page : demande l'analyse, affiche l'alerte si besoin
(async () => {
    const result = await chrome.runtime.sendMessage({ type: "PAGE" });
    if (!result || result.error || result.level === "faible") return;
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "closed" }); // isole notre style
    const style = document.createElement("style");
    style.textContent = `
.box { position: fixed; top: 16px; right: 16px; width: 340px;
z-index: 2147483647; background: #fff; color: #1b1b1b;
border: 3px solid #ef6c00; border-radius: 10px; padding: 14px;
font: 14px/1.4 system-ui, sans-serif;
box-shadow: 0 8px 30px rgba(0,0,0,.3); }
.box.high { border-color: #c62828; }
h2 { margin: 0 0 6px; font-size: 16px; }
ul { padding-left: 18px; }
button { cursor: pointer; padding: 6px 12px; }
`;
    const box = document.createElement("div");
    box.className = result.level === "élevé" ? "box high" : "box";
    box.setAttribute("role", "alert");
    // textContent (jamais innerHTML) : aucune injection de code possible
    const add = (tag, text, parent = box) => {
        const element = document.createElement(tag);
        element.textContent = text;
        parent.appendChild(element);
        return element;
    };
    add("h2", "PhishGuard – Alerte de sécurité");
    add("strong", `Risque ${result.level} (${result.score}/100)`);
    const list = add("ul", "");
    result.reasons.forEach((reason) => add("li", reason.text, list));
    add("p", "Évitez de saisir des informations personnelles sur ce site.");
    if (result.googleFlag) {
        const link = add("a", "Avis fourni par Google");
        link.href = "https://developers.google.com/safe-browsing/reference";
        link.target = "_blank";
        add("br", "");
    }
    add("button", "Fermer").addEventListener("click", () => host.remove());
    root.append(style, box);
    document.documentElement.appendChild(host);
})();