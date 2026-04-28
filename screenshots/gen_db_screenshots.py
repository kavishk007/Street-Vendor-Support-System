import sys, os
sys.stdout.reconfigure(encoding='utf-8')
import mysql.connector
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
import time

conn = mysql.connector.connect(host='localhost', user='root', password='Vabran1226$', database='street_vendor_db')
cursor = conn.cursor()

# Generate HTML for database tables
html_tables = {}
for table_name in ['vendors', 'products', 'orders', 'customers', 'inventory', 'vendor_product']:
    cursor.execute(f'SELECT * FROM {table_name} LIMIT 5')
    rows = cursor.fetchall()
    cols = [desc[0] for desc in cursor.description]
    
    html = '<table border="1" style="border-collapse:collapse; font-family:Consolas; font-size:12px; width:100%;">'
    html += '<tr>' + ''.join(f'<th style="background:#2d2d2d; color:#e0e0e0; padding:8px;">{c}</th>' for c in cols) + '</tr>'
    for row in rows:
        html += '<tr>' + ''.join(f'<td style="padding:6px; background:#1a1a1a; color:#c0c0c0; border:1px solid #333;">{str(v)[:40]}</td>' for v in row) + '</tr>'
    html += '</table>'
    html_tables[table_name] = html

out_dir = r'c:\Users\kavis\Desktop\Street Vendor Support System\screenshots'

# Schema screenshot
cursor.execute('SHOW CREATE TABLE vendors')
schema_vendors = cursor.fetchone()[1]
cursor.execute('SHOW CREATE TABLE products')
schema_products = cursor.fetchone()[1]
cursor.execute('SHOW CREATE TABLE orders')
schema_orders = cursor.fetchone()[1]

schema_html = f'''<html><body style="background:#0d1117; padding:20px; font-family:Consolas;">
<div style="background:#161b22; border-radius:8px; padding:20px; border:1px solid #30363d;">
<h3 style="color:#58a6ff;">mysql&gt; SHOW CREATE TABLE vendors;</h3>
<pre style="color:#c9d1d9; font-size:13px; overflow-x:auto; white-space:pre-wrap;">{schema_vendors}</pre>
<h3 style="color:#58a6ff; margin-top:20px;">mysql&gt; SHOW CREATE TABLE products;</h3>
<pre style="color:#c9d1d9; font-size:13px; overflow-x:auto; white-space:pre-wrap;">{schema_products}</pre>
<h3 style="color:#58a6ff; margin-top:20px;">mysql&gt; SHOW CREATE TABLE orders;</h3>
<pre style="color:#c9d1d9; font-size:13px; overflow-x:auto; white-space:pre-wrap;">{schema_orders}</pre>
</div></body></html>'''

with open(os.path.join(out_dir, 'schema.html'), 'w', encoding='utf-8') as f:
    f.write(schema_html)

# Data output screenshot
data_html = f'''<html><body style="background:#0d1117; padding:20px; font-family:Consolas;">
<div style="background:#161b22; border-radius:8px; padding:20px; border:1px solid #30363d;">
<h3 style="color:#58a6ff;">mysql&gt; SELECT * FROM vendors LIMIT 5;</h3>
{html_tables['vendors']}
<h3 style="color:#58a6ff; margin-top:20px;">mysql&gt; SELECT * FROM products LIMIT 5;</h3>
{html_tables['products']}
<h3 style="color:#58a6ff; margin-top:20px;">mysql&gt; SELECT * FROM orders LIMIT 5;</h3>
{html_tables['orders']}
</div></body></html>'''

with open(os.path.join(out_dir, 'db_data.html'), 'w', encoding='utf-8') as f:
    f.write(data_html)

cursor.close()
conn.close()

# Take screenshots
opts = Options()
opts.add_argument('--headless')
opts.add_argument('--window-size=1366,900')
opts.add_argument('--no-sandbox')

driver = webdriver.Chrome(options=opts)

for name in ['schema', 'db_data']:
    filepath = os.path.join(out_dir, f'{name}.html')
    driver.get('file:///' + filepath.replace('\\', '/'))
    time.sleep(1)
    total_height = driver.execute_script('return document.body.scrollHeight')
    driver.set_window_size(1366, total_height + 50)
    time.sleep(0.5)
    driver.save_screenshot(os.path.join(out_dir, f'{name}.png'))
    print(f'Saved {name}.png')

driver.quit()
print('Done!')
