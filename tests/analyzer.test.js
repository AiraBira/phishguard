import test from "node:test";
import assert from "node:assert/strict";
import {
    analyzeUrl, levenshtein, registrableDomain,
} from "../extension/lib/analyzer.js";
test("domaine enregistrable", () => {
    assert.equal(registrableDomain("mail.google.com"), "google.com");
    assert.equal(registrableDomain("www.impots.gouv.fr"), "impots.gouv.fr");
});
test("distance de Levenshtein", () => {
    assert.equal(levenshtein("google", "gogle"), 1);
    assert.equal(levenshtein("amazon", "amazon"), 0);
});
test("imitation de PayPal : risque élevé", () => {
    const result = analyzeUrl("https://paypa1-login-security.com");
    assert.equal(result.level, "élevé");
});
test("sites officiels : risque faible", () => {
    for (const url of [
        "https://www.paypal.com/signin",
        "https://accounts.google.com/login",
        "https://fr.wikipedia.org/wiki/Hame%C3%A7onnage",
    ]) {
        assert.equal(analyzeUrl(url).level, "faible", url);
    }
});
test("IP en HTTP avec mots suspects : risque élevé", () => {
    const result = analyzeUrl("http://127.0.0.1:8000/login-verify.html");
    assert.equal(result.level, "élevé");
});
test("marque dans un sous-domaine", () => {
    const result = analyzeUrl("https://paypal.com.exemple-site.net/");
    assert.ok(result.score >= 30);
});
test("un domaine de confiance n'est jamais signalé", () => {
    const result = analyzeUrl("http://127.0.0.1/login", ["127.0.0.1"]);
    assert.equal(result.score, 0);
});
