// Creality CFS NFC Tools - Frontend JavaScript

const API_BASE = '';

// ============================================================================
// State Management
// ============================================================================

let nfcConnected = false;
let currentTagData = null;

// ============================================================================
// DOM Elements
// ============================================================================

const elements = {
    nfcStatus: document.getElementById('nfc-status'),
    btnConnect: document.getElementById('btn-connect'),
    btnDisconnect: document.getElementById('btn-disconnect'),
    btnReadTag: document.getElementById('btn-read-tag'),
    btnClearRead: document.getElementById('btn-clear-read'),
    readResult: document.getElementById('read-result'),
    readData: document.getElementById('read-data'),
    writeForm: document.getElementById('write-form'),
    tagUid: document.getElementById('tag-uid'),
    filamentType: document.getElementById('filament-type'),
    filamentCustom: document.getElementById('filament-custom'),
    colorPicker: document.getElementById('color-picker'),
    colorHex: document.getElementById('color-hex'),
    vendor: document.getElementById('vendor'),
    spoolWeight: document.getElementById('spool-weight'),
    batchNumber: document.getElementById('batch-number'),
    btnSaveDb: document.getElementById('btn-save-db'),
    btnRefreshDb: document.getElementById('btn-refresh-db'),
    btnExportDb: document.getElementById('btn-export-db'),
    tagList: document.getElementById('tag-list'),
    rawHex: document.getElementById('raw-hex'),
    btnParse: document.getElementById('btn-parse'),
    btnClearParse: document.getElementById('btn-clear-parse'),
    parseResult: document.getElementById('parse-result'),
    parseOutput: document.getElementById('parse-output')
};

// ============================================================================
// API Functions
// ============================================================================

async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(API_BASE + endpoint, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

async function checkStatus() {
    try {
        const status = await apiRequest('/api/status');
        updateNFCStatus(status.nfc_connected);
    } catch (error) {
        console.error('Failed to check status:', error);
        updateNFCStatus(false);
    }
}

function updateNFCStatus(connected) {
    nfcConnected = connected;
    
    if (connected) {
        elements.nfcStatus.textContent = 'Verbunden';
        elements.nfcStatus.className = 'status-value connected';
        elements.btnConnect.style.display = 'none';
        elements.btnDisconnect.style.display = 'inline-block';
        elements.btnReadTag.disabled = false;
        
        // Enable write buttons
        document.querySelectorAll('#write-form button[type="submit"], #btn-save-db').forEach(btn => {
            btn.disabled = false;
        });
    } else {
        elements.nfcStatus.textContent = 'Getrennt';
        elements.nfcStatus.className = 'status-value disconnected';
        elements.btnConnect.style.display = 'inline-block';
        elements.btnDisconnect.style.display = 'none';
        elements.btnReadTag.disabled = true;
        
        // Disable write buttons
        document.querySelectorAll('#write-form button[type="submit"], #btn-save-db').forEach(btn => {
            btn.disabled = true;
        });
    }
}

// ============================================================================
// NFC Functions
// ============================================================================

async function connectNFC() {
    try {
        await apiRequest('/api/nfc/connect', { method: 'POST' });
        updateNFCStatus(true);
        showNotification('NFC Reader verbunden', 'success');
    } catch (error) {
        showNotification('Fehler beim Verbinden: ' + error.message, 'error');
    }
}

async function disconnectNFC() {
    try {
        await apiRequest('/api/nfc/disconnect', { method: 'POST' });
        updateNFCStatus(false);
        showNotification('NFC Reader getrennt', 'info');
    } catch (error) {
        showNotification('Fehler beim Trennen: ' + error.message, 'error');
    }
}

async function readTag() {
    try {
        showNotification('Lese Tag...', 'info');
        const result = await apiRequest('/api/nfc/read', { method: 'POST' });
        
        if (result.error) {
            throw new Error(result.error);
        }
        
        currentTagData = result;
        displayReadResult(result);
        showNotification('Tag erfolgreich gelesen', 'success');
        
        // Auto-fill write form
        if (result.uid) {
            elements.tagUid.value = result.uid;
        }
        
    } catch (error) {
        showNotification('Fehler beim Lesen: ' + error.message, 'error');
    }
}

function displayReadResult(data) {
    elements.readResult.style.display = 'block';
    elements.readData.textContent = JSON.stringify(data, null, 2);
}

// ============================================================================
// Tag Writing Functions
// ============================================================================

async function writeTag(event) {
    event.preventDefault();
    
    const uid = elements.tagUid.value.trim();
    if (!uid) {
        showNotification('Bitte Tag UID eingeben', 'error');
        return;
    }
    
    const tagData = {
        filament_type: getFilamentType(),
        color_hex: elements.colorHex.value,
        vendor: elements.vendor.value,
        spool_weight_empty_g: parseFloat(elements.spoolWeight.value) || 200,
        batch: elements.batchNumber.value
    };
    
    try {
        showNotification('Schreibe Tag...', 'info');
        const result = await apiRequest('/api/nfc/write', {
            method: 'POST',
            body: JSON.stringify({ uid, data: tagData })
        });
        
        if (result.success) {
            showNotification('Tag erfolgreich geschrieben', 'success');
        } else {
            throw new Error(result.error || 'Unbekannter Fehler');
        }
        
    } catch (error) {
        showNotification('Fehler beim Schreiben: ' + error.message, 'error');
    }
}

function getFilamentType() {
    const selectValue = elements.filamentType.value;
    if (selectValue === 'custom') {
        return elements.filamentCustom.value || 'Unknown';
    }
    return selectValue;
}

// ============================================================================
// Tag Database Functions
// ============================================================================

async function loadTagDatabase() {
    try {
        const result = await apiRequest('/api/tags');
        displayTagDatabase(result.tags);
    } catch (error) {
        showNotification('Fehler beim Laden der Datenbank: ' + error.message, 'error');
    }
}

function displayTagDatabase(tags) {
    if (!tags || tags.length === 0) {
        elements.tagList.innerHTML = '<p class="empty-message">Keine Tags in der Datenbank</p>';
        return;
    }
    
    const html = tags.map(tag => `
        <div class="tag-item">
            <div class="tag-info">
                <h4>${tag.uid || 'Unbekannt'}</h4>
                <p>
                    <strong>Typ:</strong> ${tag.filament_type || 'N/A'} | 
                    <strong>Farbe:</strong> ${tag.color_hex || 'N/A'} | 
                    <strong>Hersteller:</strong> ${tag.vendor || 'N/A'}
                </p>
                <p><small>Gespeichert: ${new Date(tag.saved_at).toLocaleString('de-DE')}</small></p>
            </div>
            <div class="tag-actions">
                <button class="btn btn-info" onclick="loadTagToForm('${tag.uid}')">Laden</button>
                <button class="btn btn-danger" onclick="deleteTag('${tag.uid}')">Löschen</button>
            </div>
        </div>
    `).join('');
    
    elements.tagList.innerHTML = html;
}

async function saveTagToDatabase() {
    const uid = elements.tagUid.value.trim();
    if (!uid) {
        showNotification('Bitte Tag UID eingeben', 'error');
        return;
    }
    
    const tagData = {
        filament_type: getFilamentType(),
        color_hex: elements.colorHex.value,
        vendor: elements.vendor.value,
        spool_weight_empty_g: parseFloat(elements.spoolWeight.value) || 200,
        batch: elements.batchNumber.value
    };
    
    try {
        await apiRequest(`/api/tags/${uid}`, {
            method: 'POST',
            body: JSON.stringify(tagData)
        });
        
        showNotification('Tag in Datenbank gespeichert', 'success');
        loadTagDatabase();
        
    } catch (error) {
        showNotification('Fehler beim Speichern: ' + error.message, 'error');
    }
}

async function deleteTag(uid) {
    if (!confirm(`Möchten Sie den Tag ${uid} wirklich löschen?`)) {
        return;
    }
    
    try {
        await apiRequest(`/api/tags/${uid}`, { method: 'DELETE' });
        showNotification('Tag gelöscht', 'success');
        loadTagDatabase();
    } catch (error) {
        showNotification('Fehler beim Löschen: ' + error.message, 'error');
    }
}

function loadTagToForm(uid) {
    // TODO: Load tag from database and populate form
    showNotification('Tag ' + uid + ' zum Formular geladen', 'info');
}

function exportDatabase() {
    // TODO: Export database as JSON/CSV
    showNotification('Export-Funktion in Entwicklung', 'info');
}

// ============================================================================
// Parser Functions
// ============================================================================

async function parseRawData() {
    const rawData = elements.rawHex.value.trim();
    if (!rawData) {
        showNotification('Bitte Raw-Daten eingeben', 'error');
        return;
    }
    
    try {
        const result = await apiRequest('/api/parse', {
            method: 'POST',
            body: JSON.stringify({ raw: rawData })
        });
        
        elements.parseResult.style.display = 'block';
        elements.parseOutput.textContent = JSON.stringify(result, null, 2);
        showNotification('Analyse abgeschlossen', 'success');
        
    } catch (error) {
        showNotification('Fehler bei der Analyse: ' + error.message, 'error');
    }
}

function clearParseResult() {
    elements.rawHex.value = '';
    elements.parseResult.style.display = 'none';
    elements.parseOutput.textContent = '';
}

// ============================================================================
// Utility Functions
// ============================================================================

function showNotification(message, type = 'info') {
    // Simple notification system
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function clearReadResult() {
    elements.readResult.style.display = 'none';
    elements.readData.textContent = '';
    currentTagData = null;
}

// ============================================================================
// Event Listeners
// ============================================================================

// NFC Connection
elements.btnConnect.addEventListener('click', connectNFC);
elements.btnDisconnect.addEventListener('click', disconnectNFC);

// Tag Reading
elements.btnReadTag.addEventListener('click', readTag);
elements.btnClearRead.addEventListener('click', clearReadResult);

// Tag Writing
elements.writeForm.addEventListener('submit', writeTag);
elements.btnSaveDb.addEventListener('click', saveTagToDatabase);

// Filament Type Custom
elements.filamentType.addEventListener('change', function() {
    if (this.value === 'custom') {
        elements.filamentCustom.style.display = 'block';
        elements.filamentCustom.required = true;
    } else {
        elements.filamentCustom.style.display = 'none';
        elements.filamentCustom.required = false;
    }
});

// Color Picker Sync
elements.colorPicker.addEventListener('input', function() {
    elements.colorHex.value = this.value;
});

elements.colorHex.addEventListener('input', function() {
    if (/^#[0-9A-Fa-f]{6}$/.test(this.value)) {
        elements.colorPicker.value = this.value;
    }
});

// Tag Database
elements.btnRefreshDb.addEventListener('click', loadTagDatabase);
elements.btnExportDb.addEventListener('click', exportDatabase);

// Parser
elements.btnParse.addEventListener('click', parseRawData);
elements.btnClearParse.addEventListener('click', clearParseResult);

// ============================================================================
// Initialization
// ============================================================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('Creality CFS NFC Tools initialized');
    checkStatus();
    loadTagDatabase();
    
    // Auto-refresh status every 5 seconds
    setInterval(checkStatus, 5000);
});
