"""Relais local : la clé API reste ici, pas dans le navigateur."""
import os

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request

load_dotenv()
API_KEY = os.environ["SAFE_BROWSING_KEY"]
API = "https://safebrowsing.googleapis.com/v5/urls:search"

app = Flask(__name__)

@app.post("/check")
def check():
    data = request.get_json(silent=True) or {}
    url = data.get("url", "")
    if not url.startswith(("http://", "https://")) or len(url) > 2000:
        return jsonify(error="URL invalide"), 400
    try:
        response = requests.get(
            API,
            params={"key": API_KEY, "urls": url, "alt": "json"},
            timeout=5,
        )
        response.raise_for_status()
    except requests.RequestException:
        # On ne renvoie pas le détail : il contiendrait la clé
        return jsonify(error="Service indisponible"), 502
    return jsonify(response.json())

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)