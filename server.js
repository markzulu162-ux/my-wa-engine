const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys");
const pino = require("pino");
const http = require("http");

// 1. ADD THIS: This tells Render the server is alive
http.createServer((req, res) => {
  res.writeHead(200);
  res.end("Engine is Running");
}).listen(process.env.PORT || 3000);

async function startSystem() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_session');
    
    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ["Ubuntu", "Chrome", "20.0.04"]
    });

    // 2. DELAYED REQUEST: Wait 20 seconds for stable connection
    setTimeout(async () => {
        try {
            console.log("------------------------------------");
            console.log("🛠️  MANUAL PAIRING REQUEST SENT...");
            const code = await sock.requestPairingCode("263787994120");
            console.log("\n🔑 YOUR 8-DIGIT LINK CODE IS:");
            console.log(`>>>> ${code} <<<<\n`);
            console.log("------------------------------------");
        } catch (err) {
            console.log("❌ Connection busy. Retrying...");
        }
    }, 20000); 

    sock.ev.on('creds.update', saveCreds);
}

startSystem();
