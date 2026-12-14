# Creality CFS NFC Tools

Web-basiertes Dashboard zum Lesen, Schreiben und Verwalten von Creality CFS NFC-Tags für 3D-Druck-Filament.

## Features

- 📖 **NFC Tag Reader**: Liest und zeigt Tag-Daten an
- ✍️ **Tag Writer**: Schreibt Spulen-Informationen auf NFC-Tags
- 💾 **Tag Datenbank**: Speichert und verwaltet bekannte Tags
- 🔍 **Protocol Parser**: Analysiert und dekodiert Raw-Tag-Daten
- 🎨 **Modernes Web-Interface**: Responsives Design mit Dark-Mode-Unterstützung

## Voraussetzungen

### Hardware
- NFC-Reader (PN532 oder RC522)
- ESP32/Arduino mit NFC-Unterstützung (für Hardware-Zugriff)
- Oder: Simulierter Modus für Development

### Software
- Python 3.7+
- Flask
- flask-cors

## Installation

```bash
# Repository klonen
git clone https://github.com/KaramellPraline/cfs-nfc-tools.git
cd cfs-nfc-tools

# Virtual Environment erstellen
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# oder: venv\Scripts\activate  # Windows

# Dependencies installieren
pip install -r requirements.txt
```

## Verwendung

### Web-Dashboard starten

```bash
python app.py
```

Das Dashboard ist dann verfügbar unter: **http://localhost:5000**

### Funktionen

#### 1. NFC Reader Verbinden
- Klick auf "Verbinden" Button
- Status wird oben angezeigt

#### 2. Tag Lesen
- NFC-Tag an den Reader halten
- "Tag Lesen" klicken
- Daten werden angezeigt und ins Schreib-Formular übernommen

#### 3. Tag Schreiben
- Formular ausfüllen:
  - Tag UID (wird beim Lesen automatisch ausgefüllt)
  - Filament-Typ (PLA, PETG, ABS, etc.)
  - Farbe (Color-Picker oder Hex)
  - Hersteller
  - Spulengewicht
  - Chargen-Nummer
- "Auf Tag Schreiben" klicken

#### 4. Tag Datenbank
- Tags in der Datenbank speichern
- Datenbank aktualisieren
- Tags löschen oder exportieren

#### 5. Protocol Parser
- Raw-Hex-Daten einfügen
- Analysieren klicken
- Dekodierte Felder anzeigen

## API Endpoints

### Status
- `GET /api/status` - System-Status

### NFC Operations
- `POST /api/nfc/connect` - NFC-Reader verbinden
- `POST /api/nfc/disconnect` - NFC-Reader trennen
- `POST /api/nfc/read` - Tag lesen
- `POST /api/nfc/write` - Tag schreiben

### Tag Database
- `GET /api/tags` - Alle Tags auflisten
- `GET /api/tags/<uid>` - Spezifischen Tag abrufen
- `POST /api/tags/<uid>` - Tag speichern
- `DELETE /api/tags/<uid>` - Tag löschen

### Parser
- `POST /api/parse` - Raw-Daten analysieren

## Konfiguration

### NFC Backend

In `app.py` kann das NFC-Backend konfiguriert werden:

```python
class NFCBackend:
    def __init__(self):
        self.reader_type = "simulated"  # oder "pn532", "rc522"
```

### Port ändern

```python
app.run(host='0.0.0.0', port=5000, debug=True)
```

## Projekt-Struktur

```
cfs-nfc-tools/
├── app.py                 # Flask Backend
├── static/
│   ├── index.html        # Haupt-HTML
│   ├── style.css         # Stylesheet
│   └── app.js            # Frontend JavaScript
├── requirements.txt       # Python Dependencies
└── README.md             # Dieses Dokument
```

## Development

### Debug-Modus

```bash
export FLASK_ENV=development
python app.py
```

### Mit echtem NFC-Hardware-Reader

TODO: PN532/RC522 Integration für echten Hardware-Zugriff

## Bekannte Protokolle

### Creality CFS Format (zu verifizieren)

Das genaue Format wird noch reverse-engineered. Siehe `CFS_PROTOCOL_RESEARCH.md`.

## Contributing

Pull Requests sind willkommen! Für größere Änderungen bitte zuerst ein Issue öffnen.

## Lizenz

MIT License - siehe LICENSE Datei

## Acknowledgments

- Flask Team für das großartige Web-Framework
- Community für NFC-Protocol-Research
- Alle Tester und Contributors

## Support

Bei Fragen oder Problemen:
- GitHub Issues: [cfs-nfc-tools/issues](https://github.com/KaramellPraline/cfs-nfc-tools/issues)
