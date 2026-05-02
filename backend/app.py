import os
from flask import Flask, jsonify
from flask_cors import CORS
import threading
from sync_supabase import sync

app = Flask(__name__)
CORS(app)

@app.route("/api/trigger-sync", methods=["POST"])
def trigger_sync():
    # In a real app this would be secured
    try:
        # Start sync in background
        thread = threading.Thread(target=sync)
        thread.daemon = True
        thread.start()
        return jsonify({"status": "Sync triggered successfully"})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "API is strictly fetching/pushing to Supabase."})

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
