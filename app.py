#!/usr/bin/env python3
"""
Creality CFS NFC Tag Writer/Reader Web Dashboard
Flask-basierte Web-Anwendung für das Schreiben und Lesen von NFC-Tags
"""

from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__, static_folder='static', template_folder='templates')
app.config['SECRET_KEY'] = 'cfs-nfc-tools-secret-key-change-in-production'
CORS(app)

# In-Memory Tag-Database (in production: use SQLite/PostgreSQL)
TAG_DATABASE = {}

# ============================================================================
# NFC Backend Interface (wird später durch echte Implementierung ersetzt)
# ============================================================================

class NFCBackend:
    """Abstraktes NFC-Backend (PN532, RC522, etc.)"""
    
    def __init__(self):
        self.connected = False
        self.reader_type = "simulated"
    
    def connect(self):
        """Verbinde mit NFC-Reader"""
        # TODO: Echte Implementierung für PN532/RC522
        self.connected = True
        return True
    
    def disconnect(self):
        """Trenne vom NFC-Reader"""
        self.connected = False
    
    def read_tag(self):
        """Lese NFC-Tag"""
        if not self.connected:
            return {"error": "NFC reader not connected"}
        
        # TODO: Echte Tag-Lesung
        return {
            "uid": "04A1B2C3",
            "type": "MIFARE Classic 1K",
            "data": {}
        }
    
    def write_tag(self, uid, data):
        """Schreibe NFC-Tag"""
        if not self.connected:
            return {"error": "NFC reader not connected"}
        
        # TODO: Echter Tag-Write
        return {"success": True, "uid": uid}

nfc_backend = NFCBackend()

# ============================================================================
# API Routes
# ============================================================================

@app.route('/')
def index():
    """Hauptseite"""
    return send_from_directory('static', 'index.html')

@app.route('/api/status', methods=['GET'])
def api_status():
    """System-Status"""
    return jsonify({
        "nfc_connected": nfc_backend.connected,
        "reader_type": nfc_backend.reader_type,
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/nfc/connect', methods=['POST'])
def api_nfc_connect():
    """Verbinde mit NFC-Reader"""
    success = nfc_backend.connect()
    return jsonify({"success": success})

@app.route('/api/nfc/disconnect', methods=['POST'])
def api_nfc_disconnect():
    """Trenne NFC-Reader"""
    nfc_backend.disconnect()
    return jsonify({"success": True})

@app.route('/api/nfc/read', methods=['POST'])
def api_nfc_read():
    """Lese NFC-Tag"""
    result = nfc_backend.read_tag()
    return jsonify(result)

@app.route('/api/nfc/write', methods=['POST'])
def api_nfc_write():
    """Schreibe NFC-Tag"""
    data = request.json
    
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    uid = data.get('uid', '')
    tag_data = data.get('data', {})
    
    result = nfc_backend.write_tag(uid, tag_data)
    return jsonify(result)

@app.route('/api/tags', methods=['GET'])
def api_list_tags():
    """Liste alle gespeicherten Tags"""
    return jsonify({
        "tags": list(TAG_DATABASE.values()),
        "count": len(TAG_DATABASE)
    })

@app.route('/api/tags/<uid>', methods=['GET'])
def api_get_tag(uid):
    """Hole spezifischen Tag"""
    if uid in TAG_DATABASE:
        return jsonify(TAG_DATABASE[uid])
    return jsonify({"error": "Tag not found"}), 404

@app.route('/api/tags/<uid>', methods=['POST'])
def api_save_tag(uid):
    """Speichere Tag in Datenbank"""
    data = request.json
    data['uid'] = uid
    data['saved_at'] = datetime.now().isoformat()
    
    TAG_DATABASE[uid] = data
    
    return jsonify({"success": True, "uid": uid})

@app.route('/api/tags/<uid>', methods=['DELETE'])
def api_delete_tag(uid):
    """Lösche Tag aus Datenbank"""
    if uid in TAG_DATABASE:
        del TAG_DATABASE[uid]
        return jsonify({"success": True})
    return jsonify({"error": "Tag not found"}), 404

@app.route('/api/parse', methods=['POST'])
def api_parse_tag():
    """Parke Raw-Tag-Daten"""
    data = request.json
    
    if not data or 'raw' not in data:
        return jsonify({"error": "No raw data provided"}), 400
    
    raw_hex = data['raw']
    
    # TODO: Echter Parser
    parsed = {
        "raw_length": len(raw_hex) // 2,
        "filament_type": "unknown",
        "color": "#FFFFFF",
        "vendor": "unknown"
    }
    
    return jsonify(parsed)

# ============================================================================
# Static Files
# ============================================================================

@app.route('/static/<path:filename>')
def serve_static(filename):
    """Serve static files"""
    return send_from_directory('static', filename)

# ============================================================================
# Main
# ============================================================================

if __name__ == '__main__':
    print("=" * 60)
    print("Creality CFS NFC Tools - Web Dashboard")
    print("=" * 60)
    print("\nStarting Flask server on http://localhost:5000")
    print("\nFeatures:")
    print("  - NFC Tag Reader/Writer")
    print("  - Tag Database")
    print("  - Protocol Parser")
    print("  - Web Interface")
    print("\nPress Ctrl+C to stop")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
