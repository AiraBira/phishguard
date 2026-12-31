function render(container, result) {
    container.replaceChildren();
    const add = (tag, text, className = "") => {
        const element = document.createElement(tag);
        element.textContent = text;
        element.className = className;
        container.appendChild(element);
        return element;
    };
    if (result.error) {
        add("p", "Adresse invalide.");
        return;
    }
    add("p", result.domain, "domain");
    add("p", `Risque ${result.level} (${result.score}/100)`,
        `level ${result.level}`);
    const list = add("ul", "");
    for (const reason of result.reasons) {
        const item = document.createElement("li");
        item.textContent = reason.text;
        list.appendChild(item);
    }
    if (!result.apiChecked) {
        add("small", "Base de menaces non consultée.");
    }
    if (result.googleFlag) {
        const link = add("a", "Avis fourni par Google");
        link.href = "https://developers.google.com/safe-browsing/reference";
        link.target = "_blank";
    }
}
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const key = `tab:${tab.id}`;
const stored = await chrome.storage.session.get(key);
if (stored[key]) render(document.getElementById("current"), stored[key]);
document.getElementById("analyze").addEventListener("click", async () => {
    let url = document.getElementById("url").value.trim();
    if (!url) return;
    if (!url.includes("://")) url = `https://${url}`;
    const result = await chrome.runtime.sendMessage({ type: "MANUAL", url });
    render(document.getElementById("manual"), result);
});
document.getElementById("settings").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
});