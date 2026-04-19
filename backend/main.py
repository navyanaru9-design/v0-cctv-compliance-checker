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
            ("CP Plus", "CP-UNC-TA21PL3", "R-41503125", "IP Camera", "2028-04-10", 1),
            ("CP Plus", "CP-UVR-1601E1-HC", "R-41503126", "DVR", "2028-06-25", 1),
            ("Dahua", "DH-IPC-HFW1230S1-S5", "R-41504782", "IP Camera", "2028-02-28", 1),
            ("Dahua", "DH-NVR4108HS-8P-4KS2", "R-41504783", "NVR", "2028-07-15", 1),
            ("Honeywell", "HC30WB5R1", "R-41505234", "IP Camera", "2028-08-20", 1),
            ("Honeywell", "HEN04144", "R-41505235", "NVR", "2028-09-30", 1),
            ("Bosch", "NIN-73023-A3A", "R-41506891", "IP Camera", "2028-01-15", 1),
            ("Bosch", "DIP-7184-8HD", "R-41506892", "NVR", "2028-10-25", 1),
            ("Axis", "P3245-V", "R-41507456", "IP Camera", "2028-11-10", 1),
            ("Axis", "S1148", "R-41507457", "NVR", "2028-12-05", 1),
            ("Godrej", "STE-FD20IR-720P", "R-41508123", "Analog Camera", "2028-03-30", 1),
            ("Godrej", "STE-HD1108", "R-41508124", "DVR", "2028-04-25", 1),
            ("Samsung", "XNV-8080R", "R-41509678", "IP Camera", "2028-05-15", 1),
            ("Samsung", "XRN-1610S", "R-41509679", "NVR", "2028-06-10", 1),
            ("Sony", "SNC-VB770", "R-41510234", "IP Camera", "2028-07-20", 1),
            ("Sony", "NSR-500", "R-41510235", "NVR", "2028-08-15", 1),
            ("Panasonic", "WV-X2271L", "R-41511567", "IP Camera", "2028-09-10", 1),
            ("Panasonic", "WJ-NX400", "R-41511568", "NVR", "2028-10-05", 1),
            ("Pelco", "IME329-1IS", "R-41512890", "IP Camera", "2028-11-25", 1),
            ("Hanwha Techwin", "XNP-6400RW", "R-41513245", "PTZ Camera", "2028-12-20", 1),
            ("Uniview", "IPC3614SR3-DPF28", "R-41514678", "IP Camera", "2028-01-30", 1),
            ("ZKTeco", "BL-852Q38A-LP", "R-41515901", "IP Camera", "2028-02-25", 1),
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
