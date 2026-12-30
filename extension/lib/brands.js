// Marques surveillées et leurs domaines officiels (liste à compléter)
export const BRANDS = {
    paypal: ["paypal.com", "paypal.fr", "paypal.me"],
    google: ["google.com", "google.fr"],
    microsoft: ["microsoft.com", "microsoftonline.com"],
    apple: ["apple.com", "icloud.com"],
    amazon: ["amazon.com", "amazon.fr"],
    facebook: ["facebook.com"],
    instagram: ["instagram.com"],
    netflix: ["netflix.com"],
    ameli: ["ameli.fr"],
    impots: ["impots.gouv.fr"],
    laposte: ["laposte.fr", "laposte.net"],
    creditagricole: ["credit-agricole.fr"],
    boursorama: ["boursorama.com", "boursobank.com"],
    github: ["github.com", "github.io"],
};
// Mots souvent présents dans les adresses de phishing
export const KEYWORDS = [
    "login", "signin", "secur", "verify", "verif", "update", "account",
    "confirm", "password", "bank", "wallet", "connexion", "compte",
    "remboursement", "amende",
];
export const SHORTENERS = [
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "ow.ly",
];
export const RISKY_TLDS = ["zip", "mov", "xyz", "top", "click", "tk", "gq"];
// Suffixes en deux parties (version simplifiée de la Public Suffix List)
export const TWO_PART_SUFFIXES = [
    "co.uk", "org.uk", "com.au", "co.jp", "com.br", "gouv.fr", "co.in",
];