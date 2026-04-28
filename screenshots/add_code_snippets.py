"""
Update the report to include actual code snippets in Chapter 6.
- 6.1: API.request and module structure from api.js
- 6.2: DB Pool configuration from db.js
"""
import sys, os
sys.stdout.reconfigure(encoding='utf-8')
from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

DOC_PATH = r'c:\Users\kavis\Desktop\Street Vendor Support System\Street Vendor Support System Report FINAL R2.docx'
OUT_PATH = r'c:\Users\kavis\Desktop\Street Vendor Support System\Street Vendor Support System Report FINAL R3.docx'

doc = Document(DOC_PATH)

def create_code_paragraph(text, font_size=9, font_name='Consolas'):
    """Create a paragraph formatted as a code block."""
    p = OxmlElement('w:p')
    pPr = OxmlElement('w:pPr')
    
    # Indent code blocks
    ind = OxmlElement('w:ind')
    ind.set(qn('w:left'), '720') # 0.5 inch
    pPr.append(ind)
    
    # Add a border if possible (simplified: just spacing)
    spacing = OxmlElement('w:spacing')
    spacing.set(qn('w:before'), '120')
    spacing.set(qn('w:after'), '120')
    pPr.append(spacing)
    
    p.append(pPr)
    
    r = OxmlElement('w:r')
    rPr = OxmlElement('w:rPr')
    
    rFonts = OxmlElement('w:rFonts')
    rFonts.set(qn('w:ascii'), font_name)
    rFonts.set(qn('w:hAnsi'), font_name)
    rPr.append(rFonts)
    
    sz = OxmlElement('w:sz')
    sz.set(qn('w:val'), str(font_size * 2))
    rPr.append(sz)
    
    color = OxmlElement('w:color')
    color.set(qn('w:val'), '2E2E2E') # Dark gray
    rPr.append(color)
    
    r.append(rPr)
    t = OxmlElement('w:t')
    t.set(qn('xml:space'), 'preserve')
    t.text = text
    r.append(t)
    
    p.append(r)
    return p

# ─── Code Snippets ───

frontend_code = """const API = {
    BASE_URL: '/api',
    async request(endpoint, options = {}) {
        const url = `${this.BASE_URL}${endpoint}`;
        const config = {
            headers: { 'Content-Type': 'application/json' },
            ...options
        };
        const token = Auth.getToken();
        if (token) config.headers['Authorization'] = `Bearer ${token}`;
        
        try {
            const response = await fetch(url, config);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'API Error');
            return data;
        } catch (err) {
            console.error(`API Error [${endpoint}]:`, err.message);
            throw err;
        }
    },
    vendors: {
        getAll: () => API.request('/vendors'),
        getById: (id) => API.request(`/vendors/${id}`)
    }
};"""

db_code = """const mysql = require('mysql2/promise');
const poolConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};
const pool = mysql.createPool(poolConfig);
module.exports = pool;"""

# ─── Insertion Logic ───

def insert_after_text(target_text, code_text):
    for i, p in enumerate(doc.paragraphs):
        if target_text in p.text:
            # Insert after the paragraphs belonging to this section
            # We'll insert after the last paragraph of the description
            # (which we know ends with the dynamic routing/dotenv info)
            
            # For 6.1, insert after the last description paragraph
            if '6.1' in target_text:
                # Find the third paragraph after the heading
                anchor_idx = i + 3
                anchor_para = doc.paragraphs[anchor_idx]
                code_p = create_code_paragraph(code_text)
                anchor_para._element.addnext(code_p)
                
                # Add a label
                label = OxmlElement('w:p')
                l_run = OxmlElement('w:r')
                l_t = OxmlElement('w:t')
                l_t.text = "Code Snippet: API Client Implementation (api.js)"
                l_run.append(l_t)
                label.append(l_run)
                code_p.addnext(label)
                return True
                
            if '6.2' in target_text:
                anchor_idx = i + 3
                anchor_para = doc.paragraphs[anchor_idx]
                code_p = create_code_paragraph(code_text)
                anchor_para._element.addnext(code_p)
                
                label = OxmlElement('w:p')
                l_run = OxmlElement('w:r')
                l_t = OxmlElement('w:t')
                l_t.text = "Code Snippet: Database Connection Pool (db.js)"
                l_run.append(l_t)
                label.append(l_run)
                code_p.addnext(label)
                return True
    return False

insert_after_text('6.1 Front', frontend_code)
insert_after_text('6.2 Database connectivity', db_code)

doc.save(OUT_PATH)
print(f"✅ Document saved to: {OUT_PATH}")
