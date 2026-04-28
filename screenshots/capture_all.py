import sys, os, time, json
sys.stdout.reconfigure(encoding='utf-8')
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

out_dir = r'c:\Users\kavis\Desktop\Street Vendor Support System\screenshots'
os.makedirs(out_dir, exist_ok=True)

opts = Options()
opts.add_argument('--headless')
opts.add_argument('--window-size=1366,768')
opts.add_argument('--no-sandbox')
opts.add_argument('--disable-dev-shm-usage')

driver = webdriver.Chrome(options=opts)
base = 'http://localhost:3000'

# First, login as customer
driver.get(base + '/login')
time.sleep(2)

# Set auth token via localStorage (simulated login)
# We need to use the API to login
driver.execute_script("""
    // Login via API
    fetch('/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({login: 'testuser', password: 'test1234'})
    })
    .then(r => r.json())
    .then(data => {
        if (data.token) {
            localStorage.setItem('galikart_auth', JSON.stringify(data));
            document.title = 'LOGIN_OK';
        } else {
            document.title = 'LOGIN_FAIL: ' + JSON.stringify(data);
        }
    })
    .catch(e => { document.title = 'LOGIN_ERR: ' + e.message; });
""")
time.sleep(3)
print("Login result:", driver.title)

# Now capture pages that need auth
pages = {
    'home': '/',
    'catalog': '/catalog', 
    'cart': '/cart',
    'checkout': '/checkout',
    'my_orders': '/my-orders',
    'my_account': '/my-account',
}

for name, path in pages.items():
    try:
        driver.get(base + path)
        time.sleep(3)
        # Check if we got redirected to login
        if '/login' in driver.current_url and name != 'login':
            print(f'  {name}: redirected to login, skipping auth pages')
            continue
        filepath = os.path.join(out_dir, f'{name}.png')
        driver.save_screenshot(filepath)
        fsize = os.path.getsize(filepath)
        print(f'Saved: {name}.png ({fsize} bytes) URL: {driver.current_url}')
    except Exception as e:
        print(f'Error on {name}: {e}')

# Also capture login page separately (no auth needed)
driver.execute_script("localStorage.removeItem('galikart_auth');")
driver.get(base + '/login')
time.sleep(2)
driver.save_screenshot(os.path.join(out_dir, 'login.png'))
print(f'Saved: login.png')

driver.quit()
print('Done!')
