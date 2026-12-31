const $ = (id) => document.getElementById(id);
const defaults = { apiKey: "", useBackend: false, trusted: [] };
chrome.storage.local.get(defaults).then((settings) => {
    $("apiKey").value = settings.apiKey;
    $("useBackend").checked = settings.useBackend;
    $("trusted").value = settings.trusted.join("\n");
});
$("save").addEventListener("click", async () => {
    await chrome.storage.local.set({
        apiKey: $("apiKey").value.trim(),
        useBackend: $("useBackend").checked,
        trusted: $("trusted").value
            .split("\n")
            .map((line) => line.trim().toLowerCase())
            .filter(Boolean),
    });
    $("status").textContent = "Enregistré.";
});