# Installation & Setup Guide

## Schnellstart

### 1. Virtual Environment erstellen

```bash
cd cfs-nfc-tools

# Python Virtual Environment
python3 -m venv venv

# Aktivieren
source venv/bin/activate  # Linux/Mac
# oder: venv\Scripts\activate  # Windows
```

### 2. Dependencies installieren

```bash
pip install -r requirements.txt
```

### 3. Anwendung starten

```bash
python app.py
```

Das Dashboard ist dann verfügbar unter: **http://localhost:5000**

## Erweiterte Konfiguration

### Port ändern

In `app.py` am Ende:

```python
app.run(host='0.0.0.0', port=8080, debug=True)  # Port 8080 statt 5000
```

### Extern erreichbar machen

```python
app.run(host='0.0.0.0', port=5000, debug=False)
```

Dann ist das Dashboard im Netzwerk verfügbar unter:
- `http://<server-ip>:5000`

### Production Mode

Für Production-Einsatz:

```python
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
```

Oder mit Gunicorn:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## NFC Hardware Setup

### PN532 über I2C (ESP32)

```python
# In app.py, NFCBackend Klasse erweitern
from pn532 import PN532, I2C

class NFCBackend:
    def __init__(self):
        self.pn532 = PN532(I2C, debug=False)
        self.pn532.SAM_configuration()
```

### RC522 über SPI (Arduino)

Erfordert Arduino-Serial-Kommunikation:

```python
import serial

class NFCBackend:
    def __init__(self):
        self.ser = serial.Serial('/dev/ttyUSB0', 115200)
```

## Docker Deployment

### Dockerfile erstellen

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["python", "app.py"]
```

### Bauen und Starten

```bash
docker build -t cfs-nfc-tools .
docker run -p 5000:5000 cfs-nfc-tools
```

### Docker Compose

```yaml
version: '3.8'

services:
  cfs-nfc-tools:
    build: .
    ports:
      - "5000:5000"
    restart: unless-stopped
```

```bash
docker-compose up -d
```

## Troubleshooting

### Port bereits in Verwendung

```bash
# Finde Prozess auf Port 5000
lsof -i :5000  # Linux/Mac
netstat -ano | findstr :5000  # Windows

# Prozess beenden
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

### Module nicht gefunden

```bash
# Virtual Environment aktiviert?
which python  # sollte im venv/ Pfad liegen

# Dependencies neu installieren
pip install --upgrade -r requirements.txt
```

### CORS-Fehler

Stelle sicher, dass `flask-cors` installiert ist:

```bash
pip install flask-cors
```

## Development

### Auto-Reload bei Code-Änderungen

Flask Debug-Modus ist bereits aktiviert:

```python
app.run(debug=True)  # Auto-Reload bei Datei-Änderungen
```

### Neue API-Endpoints hinzufügen

In `app.py`:

```python
@app.route('/api/new-endpoint', methods=['GET'])
def api_new_endpoint():
    return jsonify({"status": "ok"})
```

### Frontend anpassen

- HTML: `static/index.html`
- CSS: `static/style.css`
- JavaScript: `static/app.js`

## Backup & Restore

### Datenbank sichern

```bash
# Tags exportieren (wenn Datenbank implementiert)
curl http://localhost:5000/api/tags > tags_backup.json
```

### Wiederherstellen

```bash
# TODO: Import-Endpoint implementieren
```

## Performance

### Production WSGI Server

```bash
# Mit Gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app

# Mit uWSGI
uwsgi --http :5000 --wsgi-file app.py --callable app
```

### Caching

Für bessere Performance Redis Caching hinzufügen:

```python
from flask_caching import Cache

cache = Cache(app, config={'CACHE_TYPE': 'simple'})
```

## Sicherheit

### Production Checklist

- [ ] `debug=False` setzen
- [ ] Starkes SECRET_KEY generieren
- [ ] HTTPS mit Reverse-Proxy (nginx)
- [ ] Rate-Limiting hinzufügen
- [ ] Authentication implementieren
- [ ] Input-Validierung verschärfen

### SECRET_KEY generieren

```python
import secrets
print(secrets.token_hex(32))
```

In `app.py`:

```python
app.config['SECRET_KEY'] = 'your-generated-key-here'
```

## Monitoring

### Logs anzeigen

```bash
# Flask Debug-Logs
python app.py

# Mit Log-File
python app.py > app.log 2>&1 &
```

### System-Monitoring

```bash
# CPU/Memory Usage
top -p $(pgrep -f "python app.py")

# Oder mit htop
htop -p $(pgrep -f "python app.py")
```
