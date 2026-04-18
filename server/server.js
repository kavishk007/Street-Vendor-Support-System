require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`
    ╔══════════════════════════════════════════════╗
    ║   🛒 Street Vendor Support System            ║
    ║   Server running on http://localhost:${PORT}     ║
    ║   API base: http://localhost:${PORT}/api         ║
    ╚══════════════════════════════════════════════╝
    `);
});
