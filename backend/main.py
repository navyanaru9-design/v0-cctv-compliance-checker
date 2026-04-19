import fastapi
import fastapi.middleware.cors
import sqlite3
import os
from datetime import datetime, timedelta
import random

app = fastapi.FastAPI()

app.add_middleware(
    fastapi.middleware.cors.CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database path
import os
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cctv_compliance.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Create devices table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS devices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            brand TEXT NOT NULL,
            model TEXT NOT NULL,
            certificate_number TEXT UNIQUE NOT NULL,
            category TEXT NOT NULL,
            valid_until TEXT NOT NULL,
            certified INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Check if data already exists
    cursor.execute('SELECT COUNT(*) FROM devices')
    count = cursor.fetchone()[0]
    
    if count == 0:
        # Sample data with realistic BIS certificate numbers
        devices = [
            ("Hikvision", "DS-2CD2143G2-I", "R-41502468", "IP Camera", "2028-03-15", 1),
            ("Hikvision", "DS-7608NI-K2", "R-41502469", "NVR", "2028-05-20", 1),
            ("Hikvision", "DS-2CD2043G0-I", "R-41502470", "IP Camera", "2028-11-15", 1),
            ("Hikvision", "DS-2DE4225IW-DE", "R-41502471", "PTZ Camera", "2029-01-10", 1),
            ("CP Plus", "CP-UNC-TA21PL3", "R-41503125", "IP Camera", "2028-04-10", 1),
            ("CP Plus", "CP-UVR-1601E1-HC", "R-41503126", "DVR", "2028-06-25", 1),
            ("CP Plus", "CP-VNC-T21R3-V2", "R-41503127", "IP Camera", "2029-03-05", 1),
            ("CP Plus", "CP-UNP-2521L15-HC", "R-41503128", "PTZ Camera", "2029-07-20", 1),
            ("Dahua", "DH-IPC-HFW1230S1-S5", "R-41504782", "IP Camera", "2028-02-28", 1),
            ("Dahua", "DH-NVR4108HS-8P-4KS2", "R-41504783", "NVR", "2028-07-15", 1),
            ("Dahua", "DH-IPC-HDW1431S1-S4", "R-41504784", "Dome Camera", "2029-02-14", 1),
            ("Dahua", "DH-SD49225XA-HNR", "R-41504785", "PTZ Camera", "2029-09-11", 1),
            ("Honeywell", "HC30WB5R1", "R-41505234", "IP Camera", "2028-08-20", 1),
            ("Honeywell", "HEN04144", "R-41505235", "NVR", "2028-09-30", 1),
            ("Honeywell", "HBD3PR1", "R-41505236", "Bullet Camera", "2028-12-12", 1),
            ("Honeywell", "HC60W45R2", "R-41505237", "Dome Camera", "2029-04-18", 1),
            ("Bosch", "NIN-73023-A3A", "R-41506891", "IP Camera", "2028-01-15", 1),
            ("Bosch", "DIP-7184-8HD", "R-41506892", "NVR", "2028-10-25", 1),
            ("Bosch", "NDP-5512-Z30", "R-41506893", "PTZ Camera", "2028-11-22", 1),
            ("Bosch", "NBE-3502-AL", "R-41506894", "Bullet Camera", "2029-06-05", 1),
            ("Axis", "P3245-V", "R-41507456", "IP Camera", "2028-11-10", 1),
            ("Axis", "S1148", "R-41507457", "NVR", "2028-12-05", 1),
            ("Axis", "M3065-V", "R-41507458", "Dome Camera", "2029-01-30", 1),
            ("Axis", "Q6135-LE", "R-41507459", "PTZ Camera", "2029-08-14", 1),
            ("Godrej", "STE-FD20IR-720P", "R-41508123", "Analog Camera", "2028-03-30", 1),
            ("Godrej", "STE-HD1108", "R-41508124", "DVR", "2028-04-25", 1),
            ("Godrej", "Seethru-IP-2MP", "R-41508125", "IP Camera", "2029-05-19", 1),
            ("Godrej", "Seethru-NVR-16CH", "R-41508126", "NVR", "2029-10-21", 1),
            ("Samsung", "XNV-8080R", "R-41509678", "IP Camera", "2028-05-15", 1),
            ("Samsung", "XRN-1610S", "R-41509679", "NVR", "2028-06-10", 1),
            ("Samsung", "PNV-A9081R", "R-41509680", "Dome Camera", "2028-11-11", 1),
            ("Samsung", "QND-8010R", "R-41509681", "IP Camera", "2029-03-25", 1),
            ("Sony", "SNC-VB770", "R-41510234", "IP Camera", "2028-07-20", 1),
            ("Sony", "NSR-500", "R-41510235", "NVR", "2028-08-15", 1),
            ("Sony", "SNC-WR632C", "R-41510236", "PTZ Camera", "2028-09-09", 1),
            ("Sony", "SNC-EM641", "R-41510237", "Dome Camera", "2029-02-28", 1),
            ("Panasonic", "WV-X2271L", "R-41511567", "IP Camera", "2028-09-10", 1),
            ("Panasonic", "WJ-NX400", "R-41511568", "NVR", "2028-10-05", 1),
            ("Panasonic", "WV-S1531LTN", "R-41511569", "Bullet Camera", "2029-01-15", 1),
            ("Panasonic", "WV-X6533LN", "R-41511570", "PTZ Camera", "2029-07-30", 1),
            ("Pelco", "IME329-1IS", "R-41512890", "IP Camera", "2028-11-25", 1),
            ("Pelco", "IBP331-1ER", "R-41512891", "Bullet Camera", "2029-04-12", 1),
            ("Pelco", "VXP-2-36-8-S", "R-41512892", "NVR", "2029-08-22", 1),
            ("Hanwha Techwin", "XNP-6400RW", "R-41513245", "PTZ Camera", "2028-12-20", 1),
            ("Hanwha Techwin", "XNB-6000", "R-41513246", "Box Camera", "2029-05-18", 1),
            ("Hanwha Techwin", "PRN-4011", "R-41513247", "NVR", "2029-11-05", 1),
            ("Uniview", "IPC3614SR3-DPF28", "R-41514678", "IP Camera", "2028-01-30", 1),
            ("Uniview", "NVR302-16S2", "R-41514679", "NVR", "2028-08-11", 1),
            ("Uniview", "IPC2124SR3-DPF36", "R-41514680", "Bullet Camera", "2029-02-10", 1),
            ("ZKTeco", "BL-852Q38A-LP", "R-41515901", "IP Camera", "2028-02-25", 1),
            ("ZKTeco", "Z8008NF-P", "R-41515902", "NVR", "2028-06-15", 1),
            ("ZKTeco", "FC-822Q38A", "R-41515903", "Dome Camera", "2029-03-30", 1),
            ("Secureye", "SIP-2HD-W", "R-41516101", "IP Camera", "2028-05-22", 1),
            ("Secureye", "S-NVR-16", "R-41516102", "NVR", "2028-10-18", 1),
            ("Prama", "PT-NC123-I", "R-41517201", "IP Camera", "2028-07-07", 1),
            ("Prama", "PT-NR108-K1", "R-41517202", "NVR", "2028-12-01", 1),
            ("Matrix", "SATATYA-CIBR20FL28CWS", "R-41518301", "Bullet Camera", "2029-01-20", 1),
            ("Matrix", "SATATYA-NVR1601X", "R-41518302", "NVR", "2029-06-15", 1),
        ]
        
        cursor.executemany('''
            INSERT INTO devices (brand, model, certificate_number, category, valid_until, certified)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', devices)
        
    conn.commit()
    conn.close()


# Initialize database on startup
init_db()


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/devices")
async def get_devices():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM devices ORDER BY brand, model')
    rows = cursor.fetchall()
    conn.close()
    
    devices = []
    for row in rows:
        devices.append({
            "id": row["id"],
            "brand": row["brand"],
            "model": row["model"],
            "certificate_number": row["certificate_number"],
            "category": row["category"],
            "valid_until": row["valid_until"],
            "certified": bool(row["certified"])
        })
    
    return {"devices": devices, "total": len(devices)}


@app.get("/check")
async def check_compliance(query: str = ""):
    if not query or len(query.strip()) < 2:
        return {"results": [], "message": "Please enter at least 2 characters to search"}
    
    conn = get_db()
    cursor = conn.cursor()
    
    search_term = f"%{query.strip()}%"
    cursor.execute('''
        SELECT * FROM devices 
        WHERE brand LIKE ? OR model LIKE ? OR certificate_number LIKE ?
        ORDER BY brand, model
    ''', (search_term, search_term, search_term))
    
    rows = cursor.fetchall()
    conn.close()
    
    results = []
    for row in rows:
        results.append({
            "id": row["id"],
            "brand": row["brand"],
            "model": row["model"],
            "certificate_number": row["certificate_number"],
            "category": row["category"],
            "valid_until": row["valid_until"],
            "certified": bool(row["certified"])
        })
    
    return {
        "results": results,
        "total": len(results),
        "query": query
    }


@app.get("/stats")
async def get_stats():
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('SELECT COUNT(*) FROM devices')
    total = cursor.fetchone()[0]
    
    cursor.execute('SELECT COUNT(DISTINCT brand) FROM devices')
    brands = cursor.fetchone()[0]
    
    cursor.execute('SELECT category, COUNT(*) as count FROM devices GROUP BY category')
    categories = {row[0]: row[1] for row in cursor.fetchall()}
    
    conn.close()
    
    return {
        "total_devices": total,
        "total_brands": brands,
        "categories": categories
    }

@app.post("/scan")
async def scan_label(image: fastapi.UploadFile = fastapi.File(...)):
    # Mock response since we don't have a real OCR model connected
    content = await image.read()
    
    is_certified = random.choice([True, False])
    
    if is_certified:
        return {
            "status": "Certified",
            "detected_text": "Model: CP-UNC-TA21PL3",
            "brand": "CP Plus",
            "model": "CP-UNC-TA21PL3",
            "certificate_number": "R-41503125",
            "valid_until": "2028-04-10T00:00:00Z",
            "category": "IP Camera"
        }
    else:
        return {
            "status": "Not Certified",
            "detected_text": "Unknown Device SN: 99823749"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=5000)
