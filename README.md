# PhishGuard
Extension Chrome (Manifest V3) qui évalue le risque de phishing d'un site
et affiche une alerte expliquant pourquoi.
## Fonctionnalités
- Détection d'imitations de marques (homoglyphes, distance de Levenshtein)
- Analyse de l'URL (IP, punycode, mots suspects, sous-domaines...)
- Vérification optionnelle avec Google Safe Browsing v5
- Backend Flask optionnel pour protéger la clé API
- Tests automatiques (node:test) et GitHub Actions
## Installation
1. Cloner le dépôt
2. Ouvrir `chrome://extensions` et activer le mode développeur
3. « Charger l'extension non empaquetée » puis choisir `extension/`
## Tests
npm test
## Limites
Outil pédagogique : il peut y avoir des faux positifs et des faux négatifs.
La liste des marques et des suffixes de domaine est volontairement courte.