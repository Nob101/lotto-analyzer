/**
 * Express Server Entry Point - Lotto Analyzer Backend
 * Initializes the database connection, configures JSON & static asset middleware,
 * registers REST endpoints for lottery games (EuroMillions, Joker, Lotto 6 aus 45),
 * and manages automatic process shutdown via browser keep-alive heartbeats.
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

// Importing database setup initializes the DB connection and schema/tables on startup
import db from './config/db.js';    // Importiert  DB-Setup!


// Lottery route handlers (including endpoints backed by the Java service)
import { 
    getEuromillionsHistory, 
    saveEuromillionsDraw, 
    getJokerHistory, 
    saveJokerNumber,
    // Java erweiterung
    getLottoHistory,  // NEU
    saveLottoDraw     // NEU
} from './controllers/lotteryControllers.js';


// ============================================================================
// PATH & SERVER INITIALIZATION
// ============================================================================

// Resolve __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;


// ============================================================================
//  MIDDLEWARE & STATIC ASSETS
// ============================================================================

// Parse incoming JSON request bodies
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));


// ============================================================================
//  REST API ROUTES
// ============================================================================

// EuroMillions endpoints
app.get('/api/euromillions', getEuromillionsHistory);
app.post('/api/euromillions', saveEuromillionsDraw);


// Joker endpoints
app.get('/api/joker', getJokerHistory);
app.post('/api/joker', saveJokerNumber);

// Lotto 6 aus 45 endpoints (delegates processing/persistence via controller to Java backend)
app.get('/api/lotto', getLottoHistory);
app.post('/api/lotto', saveLottoDraw);




// ============================================================================
//  BROWSER HEARTBEAT & AUTO-SHUTDOWN WATCHDOG
// ============================================================================

// Tracks the timestamp of the last frontend heartbeat and whether a browser tab connected
let lastPing = Date.now();
let isBrowserOpen = false;

app.post('/api/keep-alive', (req, res) => {
    lastPing = Date.now();
    isBrowserOpen = true;
    res.sendStatus(200);
});

setInterval(() => {
    if (isBrowserOpen && (Date.now() - lastPing > 8000)) {
        console.log("Browser-Fenster geschlossen. Server wird heruntergefahren....");
        process.exit(0);
    }
}, 3000);


// Server start
app.listen(PORT, () => {
    console.log(` Server läuft auf: http://localhost:${PORT} ....Browser wird geöffnet`);
});


