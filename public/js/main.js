
/**
 * Main Entry Point - Lotto Analyzer Frontend
 * Manages DOM initialization, form submissions, API communication (Node.js / Java backends),
 * statistical frequency rendering, tab navigation, and server heartbeat monitoring.
 */

import { randomGuesser } from "./utils/randomCreater.js";
import { ladeWetter } from "./api/weather_api.js";
import * as Joker from "./modules/joker.js";
import * as Analyze from "./modules/analyze.js";

// ============================================================================
// DOM SELECTORS & APPLICATION STATE
// ============================================================================

// EuroMillions DOM elements
const digitForm = document.querySelector('#main');
const outputDiv = document.getElementById('output');
const hauptZahlen = document.getElementById('zahlen');
const zusatzZahlen = document.getElementById('zz');

// Lotto 6 aus 45 DOM elements
const lottoForm = document.querySelector('#lotto-main');
const lottoHauptZahlenContainer = document.getElementById('lotto-zahlen');
const lottoComboOutput = document.getElementById('lotto-comboOutput');

// Navigation tabs & content sections
const navEuromillionen = document.getElementById('nav-euromillionen');
const navJoker = document.getElementById('nav-joker');
const navLotto = document.getElementById('nav-lotto');

const sectionEuromillionen = document.getElementById('section-euromillionen');
const sectionJoker = document.getElementById('section-joker');
const sectionLotto = document.getElementById('section-lotto');

let zahlen = [];
let zz = [];


// ============================================================================
//  DYNAMIC FORM FIELD GENERATION
// ============================================================================

// Generate input fields for EuroMillions (5 main numbers: 1–50, 2 lucky stars: 1–12)
createInputFields(hauptZahlen, 5, 'haupt');
createInputFields(zusatzZahlen, 2, 'zusatz');

// Generate input fields for Lotto 6 aus 45 (6 main numbers + 1 bonus number: 1–45)
if (lottoHauptZahlenContainer) {
    createInputFields(lottoHauptZahlenContainer, 6, 'lotto-haupt');

    // Append bonus number ("Zusatzzahl") input manually
    const zzLabel = document.createElement('label');
    const zzInput = document.createElement('input');
        zzInput.type = 'number';
        zzInput.id = 'lotto-zz';
        zzInput.min = 1;
        zzInput.max = 45;
        zzInput.required = true;
        zzLabel.htmlFor = zzInput.id;
        zzLabel.textContent = ' Zusatzzahl:';

    lottoHauptZahlenContainer.appendChild(zzLabel);
    lottoHauptZahlenContainer.appendChild(zzInput);
}

/**
 * Dynamically creates labeled numeric input elements with game-specific min/max bounds.
 * @param {HTMLElement} container - Target DOM container for the inputs
 * @param {number} count - Number of input fields to generate
 * @param {string} prefix - ID prefix ('haupt', 'zusatz', or 'lotto-haupt')
 */

function createInputFields(container, count, prefix) {
    if (!container) return;
    for (let i = 1; i <= count; i++) {
        const label = document.createElement('label');
        const input = document.createElement('input');

        input.type = 'number';
        input.id = `${prefix}${i}`;
        input.min = 1;
        input.max = prefix === 'haupt' ? 50 : (prefix === 'zusatz' ? 12 : 45);
        input.required = true;

        label.htmlFor = input.id;
        label.textContent = `Zahl ${i}:`;

        container.appendChild(label);
        container.appendChild(input);
    }
}

// ============================================================================
// STATISTICAL HELPER FUNCTIONS
// ============================================================================

/**
 * Calculates the top N most frequent numbers in a given array and returns them sorted numerically.
 * @param {number[]} arr - Flat array of drawn numbers
 * @param {number} [topN=7] - Number of top results to return
 * @returns {Array<[string, number]>} Array of [number, frequencyCount] pairs
 */
function findTopFrequentNumbers(arr, topN = 7) {
    const frequencyMap = {};
    arr.forEach(num => { frequencyMap[num] = (frequencyMap[num] || 0) + 1; });
    const frequencyArray = Object.entries(frequencyMap);
    frequencyArray.sort((a, b) => b[1] - a[1]);
    const topFrequentNumbers = frequencyArray.slice(0, topN);
    topFrequentNumbers.sort((a, b) => a[0] - b[0]);
    return topFrequentNumbers;
}

//  DATA-LOADER DB

async function loadJokerDataAndAnalyze() {
    try {
        const response = await fetch('/api/joker');
        if (!response.ok) throw new Error('Fehler beim Laden der Joker-Daten');
        const rows = await response.json();

            console.log("---Letzten 5 Joker-Ziehungen---");
            console.table(rows.slice(-5).reverse());

        Joker.setJokerHistory(rows);
        Joker.analyzeSixDigitHistory();
    } catch (error) {
        console.error('Fehler beim Laden der Joker-Daten:', error);
    }
}

async function loadDataAndAnalyze() {
    try {
        const response = await fetch('/api/euromillions');
        if (!response.ok) throw new Error('Fehler beim Laden aus der DB');
        const rows = await response.json();

            console.log("---Letzten 5 Euromillionen-Ziehungen---");
            console.table(rows.slice(-5).reverse());

        zahlen = [];
        zz = [];
        rows.forEach(row => {
            zahlen.push(row.h1, row.h2, row.h3, row.h4, row.h5);
            zz.push(row.z1, row.z2);
        });

        analyzeNumbers();
        Analyze.analyzeAndDisplayNumberSequences(zahlen);
    } catch (error) {
        console.error('Fehler beim Laden der DB-Daten:', error);
    }
}

// NEW: Lotto analyzer
async function loadLottoDataAndAnalyze() {
    try {
        const response = await fetch('/api/lotto');
        if (!response.ok) throw new Error('Fehler beim Laden der Lotto-Daten aus der DB');
        
       const rows = await response.json();
        if (!Array.isArray(rows) || rows.length === 0) return;   //JAVA


            console.log("---Letzten 5 Lotto 6 aus 45-Ziehungen---");
            console.table(rows.slice(-5).reverse());

        // Arrays für die Häufigkeitsanalyse sammeln
        let lottoZahlen = [];
        let lottoZZ = [];

        rows.forEach(row => {
            lottoZahlen.push(row.h1, row.h2, row.h3, row.h4, row.h5, row.h6);
            lottoZZ.push(row.zz);
        });

        // Statistische Langzeitauswertung berechnen (nutzt deine findTopFrequentNumbers Funktion)
        const anzahlZiehungen = rows.length;
        const topHauptzahlen = findTopFrequentNumbers(lottoZahlen);
        const topZusatzzahlen = findTopFrequentNumbers(lottoZZ);

        if (lottoComboOutput) {
            lottoComboOutput.innerHTML = `
                Von insgesamt <span class="blue">${anzahlZiehungen}</span> Ziehungen <br><br>  
                kamen folgende Zahlen am häufigsten vor: <br><br> 
                <span class="ichigo">Hauptzahlen:</span> <span class="green">${topHauptzahlen.map(entry => `${entry[0]}(${entry[1]})`).join(' - ')}</span><br>
                <span class="ichigo">Zusatzzahlen:</span> <span class="red">${topZusatzzahlen.map(entry => `${entry[0]}(${entry[1]})`).join(' - ')}</span><br><br>
            `;
        }

                const freqMap2 = Analyze.analyzeLottoSequences(rows);
                const freqMap3 = Analyze.analyzeLotto3ComboFrequency(rows);
                Analyze.displayLottoCombos(freqMap2, freqMap3, anzahlZiehungen);

                const javaBox = document.getElementById('lotto-java-box');
                const latestAnalysis = rows[rows.length - 1]?.analysis;

                if (javaBox && latestAnalysis) {
            const pairsText = latestAnalysis.neighborPairs && latestAnalysis.neighborPairs.length > 0
                ? latestAnalysis.neighborPairs.map(p => `<span class="green">${p}</span>`).join(' , ')
                : `<span class="red">keine</span>`;

            const neighborFreq = {};
            const evenOddFreq = {};

            rows.forEach(row => {
                const nums = [row.h1, row.h2, row.h3, row.h4, row.h5, row.h6].sort((a, b) => a - b);
                const even = nums.filter(n => n % 2 === 0).length;
                const odd = 6 - even;
                const patternKey = `${even} gerade / ${odd} ungerade`;
                evenOddFreq[patternKey] = (evenOddFreq[patternKey] || 0) + 1;

                for (let i = 1; i < nums.length; i++) {
                    if (nums[i] - nums[i - 1] === 1) {
                        const pairKey = `${nums[i - 1]} | ${nums[i]}`;
                        neighborFreq[pairKey] = (neighborFreq[pairKey] || 0) + 1;
                    }
                }
            });

            const topNeighbors = Object.entries(neighborFreq)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);

            const topPatterns = Object.entries(evenOddFreq)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);

            javaBox.innerHTML = `
                <h3 class="ichigo">Analyse (letzte Ziehung)</h3>
                <ul>
                    <li>Verteilung: <span class="green">${latestAnalysis.even} gerade</span> / <span class="blue">${latestAnalysis.odd} ungerade</span> (von 6 Zahlen)</li>
                    <li>Summe: <span class="blue">${latestAnalysis.totalSum}</span> (Ø <span class="green">${latestAnalysis.average}</span>)</li>
                    <li>Spannweite: <span class="green">${latestAnalysis.rangeMin} – ${latestAnalysis.rangeMax}</span></li>
                    <li>Direkte Nachbarpaare: ${pairsText}</li>
                </ul>

                <h3 class="ichigo">Häufigste Nachbarpaare (alle ${anzahlZiehungen} Ziehungen)</h3>
                <ul>
                    ${topNeighbors.length > 0
                        ? topNeighbors.map(([pair, count]) => `<li>Nachbarn <span class="green">${pair}</span> kamen <span class="blue">${count}</span> mal vor</li>`).join('')
                        : `<li>Noch keine Nachbarpaare in der Historie.</li>`
                    }
                </ul>

                <h3 class="ichigo">Häufigste Gerade/Ungerade-Muster</h3>
                <ul>
                    ${topPatterns.map(([pattern, count]) => `<li>Muster <span class="green">${pattern}</span> kam <span class="blue">${count}</span> mal vor</li>`).join('')}
                </ul>
            `;
        }

    } catch (error) {
        console.error('Fehler beim Laden der Lotto-Historie:', error);
    }
}

/**
 * Renders the top frequent main and bonus numbers for EuroMillions into the DOM.
 */
function analyzeNumbers() {
    if (!outputDiv) return;
    const anzahl = zz.length / 2; 
    const result = findTopFrequentNumbers(zahlen);
    const result2 = findTopFrequentNumbers(zz);

    outputDiv.innerHTML = `
        Von insgesamt <span class="blue">${anzahl}</span> Ziehungen <br><br>  
        kamen folgende Zahlen am häufigsten vor: <br><br> 
        <span class="ichigo">Hauptzahlen:</span> <span class="green">${result.map(entry => `${entry[0]}(${entry[1]})`).join(' - ')}</span><br>
        <span class="ichigo">Zusatzzahlen:</span> <span class="red">${result2.map(entry => `${entry[0]}(${entry[1]})`).join(' - ')}</span><br><br>
    `;
}



// --- EVENT LISTENER (SUBMITS) ---

// Euromillionen 
digitForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const neueHauptzahlen = [];
    const neueZusatzzahlen = [];
    let isValid = true;
    const ziehungsTag = document.getElementById('ziehungstag').value || null;

    for (let i = 1; i <= 5; i++) {
        const wert = parseInt(document.getElementById(`haupt${i}`).value);
        if (wert >= 1 && wert <= 50) neueHauptzahlen.push(wert); else isValid = false;
    }
    for (let i = 1; i <= 2; i++) {
        const wert = parseInt(document.getElementById(`zusatz${i}`).value);
        if (wert >= 1 && wert <= 12) neueZusatzzahlen.push(wert); else isValid = false;
    }

    if (new Set(neueHauptzahlen).size !== neueHauptzahlen.length) {
        alert("Fehler: Du darfst keine Hauptzahl doppelt eingeben!");
        return;
    }

    if (isValid) {
        try {
            const response = await fetch('/api/euromillions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ haupt: neueHauptzahlen, zusatz: neueZusatzzahlen, ziehungstag: ziehungsTag })
            });
            if (!response.ok) throw new Error('Fehler beim Speichern');
            digitForm.reset();
            await loadDataAndAnalyze();
        } catch (error) {
            alert("Fehler beim Speichern in die Datenbank.");
        }
    }
});

// Joker 
const analyzeSixBtn = document.getElementById('analyzeSixBtn');
const sixDigitInput = document.getElementById('sixDigitInput');
if (analyzeSixBtn) {
    analyzeSixBtn.addEventListener('click', async (e) => {
        e.preventDefault(); 
        const inputValue = sixDigitInput.value.trim();
        if (/^\d{6}$/.test(inputValue)) {
            try {
                const response = await fetch('/api/joker', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ joker_number: inputValue })
                });
                if (!response.ok) throw new Error('Fehler beim Speichern');
                sixDigitInput.value = '';
                await loadJokerDataAndAnalyze();
            } catch (error) {
                alert("Fehler beim Speichern der Joker-Zahl.");
            }
        } else {
            alert("Bitte gib eine gültige 6-stellige Zahl ein.");
        }
    });
}

// NEU: Lotto 6 aus 45 (Kommunikation mit dem Java-Backend)
if (lottoForm) {
    lottoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const neueHauptzahlen = [];
        const ziehungsTag = document.getElementById('lotto-ziehungstag').value || null;
        let isValid = true;

        for (let i = 1; i <= 6; i++) {
            const wert = parseInt(document.getElementById(`lotto-haupt${i}`).value);
            if (wert >= 1 && wert <= 45) neueHauptzahlen.push(wert); else isValid = false;
        }

        const zusatzZahl = parseInt(document.getElementById('lotto-zz').value);
        if (isNaN(zusatzZahl) || zusatzZahl < 1 || zusatzZahl > 45) isValid = false;

        const alleZahlen = [...neueHauptzahlen, zusatzZahl];
        if (new Set(alleZahlen).size !== alleZahlen.length) {
            alert("Fehler: Alle Zahlen inklusive der Zusatzzahl müssen einzigartig sein!");
            return;
        }

        if (isValid) {
            try {
                const response = await fetch('/api/lotto', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ haupt: neueHauptzahlen, zz: zusatzZahl, ziehungstag: ziehungsTag })
                });


                if (!response.ok) throw new Error('Fehler bei der Java-Berechnung');
                    lottoForm.reset();
                    await loadLottoDataAndAnalyze();
                
            } catch (error) {
                console.error("Abgefangener Fehler im JS: ",error);
                alert("Fehler beim Verarbeiten der Lotto-Daten im Backend.");
            }
        } else {
            alert("Bitte überprüfe deine Eingaben (Zahlen von 1-45).");
        }
    });
}


// ============================================================================
// UI NAVIGATION & SERVER LIFECYCLE
// ============================================================================

// Tab switching between EuroMillions, Joker, and Lotto 6 aus 45 sections
const navItems = [
    { nav: navEuromillionen, sec: sectionEuromillionen },
    { nav: navJoker, sec: sectionJoker },
    { nav: navLotto, sec: sectionLotto }
];

navItems.forEach(item => {
    if (item.nav) {
        item.nav.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(i => {
                if (i.nav) i.nav.classList.remove('active');
                if (i.sec) i.sec.classList.remove('active');
            });
            item.nav.classList.add('active');
            if (item.sec) item.sec.classList.add('active');
        });
    }
});



/**
 * Sends a keep-alive heartbeat ping to the Express server every 4 seconds.
 * Allows the local server to auto-shutdown cleanly once the browser tab is closed.
 */
function startHeartbeat() {
    setInterval(() => {
        fetch('/api/keep-alive', {
            method: 'POST'
        }).catch(()=> {
            // Falls Server nicht antwortet
            console.warn("Server nicht erreichbar. Heartbeat gestoppt.");
            clearInterval(heartbeatInterval);
        });
    }, 4000);
}







// INITIALISIERUNG
async function init() {
    await loadJokerDataAndAnalyze();
    await loadDataAndAnalyze();
    await loadLottoDataAndAnalyze();

    randomGuesser();
    ladeWetter();

    startHeartbeat();  //NEW
}

init();