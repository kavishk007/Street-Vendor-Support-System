<div align="center">
  <img src="https://img.shields.io/badge/GaliKart-Street%20Vendor%20Ecosystem-4F46E5?style=for-the-badge&logo=appveyor" />
</div>

<br/>

<div align="center">
  <h3>📍 <b>Discover Local Shops Near You</b></h3>
  <p>A full-stack, comprehensive Hyper-Local marketplace allowing users to discover street vendors via real-world coordinate GPS mapping and providing a fully functioning e-commerce backend.</p>
</div>

---

## ✨ Features

- **🌐 Live GPS Proximity Tracker**: Utilizes OS HTML5 Geolocation alongside an injected **Mathematical SQL Haversine Equation** to actively plot physical distances (in KM) between users and vendors.
- **🏪 Dedicated Vendor Portals**: Allows local businesses to securely sign up and map their business, managing catalogs seamlessly without backend support.
- **🖼️ Automatic HD Imagery Pipeline**: Deterministic logic maps any newly created product to a high-density Unsplash image, saving vendors hours of setup time.
- **🔐 Google Zero-Friction Authentication**: High-security, popup-proof inline interactive Google Identity Model integrations for ultra-fast customer onboarding.
- **🛍️ Reactive Front-End Cart**: Session-persistent frontend checkout arrays bridging directly into the database's live order registry.
- **🎨 Premium UI Ecosystem**: Engineered purely with ultra-lightweight, lightning-fast vanilla Javascript, CSS Custom Property themes, and zero bulky frameworks!

## 🛠️ Technology Stack

| Architecture  | Technology |
| ------------- | ------------- |
| **Frontend**  | HTML5, Vanilla JavaScript, Vanilla CSS (Custom Properties) |
| **Backend**   | Node.js, Express.js |
| **Database**  | MySQL (Relational Schema with 5NF Normalization) |
| **Location Tracking**| Native DOM Geolocation API + OpenStreetMap Nominatim |
| **Authentication** | Google Identity Services SDK + JWT Bearer Tokens |

## 🚀 Installation & Setup

You will need **Node.js** and a local **MySQL** Server running to properly operate GaliKart.

1. **Clone & Install Dependencies**
```bash
git clone https://github.com/your-repo/GaliKart.git
cd GaliKart
npm install
```

2. **Configure Environment**
Create a `.env` file in the `server` directory and paste your configuration:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=street_vendor_db
PORT=3000
JWT_SECRET=your_super_secret_key_2026
NODE_ENV=development
```

3. **Database Initialization**
You can rapidly seed the entire GPS-tracked local ecosystem through our automated scripts.
*Ensure your MySQL instance is running before executing.*
```bash
npm run db:init
```

4. **Launch GaliKart**
```bash
npm run dev
```
Navigate to `http://localhost:3000` to interact with your local platform!

---

## 🏗️ Architecture & Math Engine
GaliKart computes raw geographical data over standard relational storage environments.

When rendering the `Trending Right Now` interface, the Node environment calculates the sphere of the earth using this mathematical execution in native SQL, drastically accelerating API responses without needing post-processing algorithms:

*(The Physical Haversine execution injected in `vp.service.js`)*
```sql
(6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) AS computed_physical_distance
ORDER BY computed_physical_distance ASC
```

## 🔒 Security
- **JWT Protection**: Internal API Routes natively intercepted via `/middleware/auth.js` Bearer evaluation.
- **Form Guardrails**: Secure payload processing for authentication requests.
- **Graceful Fallbacks**: Safe handling of denied geographic capabilities without bricking application logic.
