const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys");
const pino = require("pino");

async function startSystem() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_session');
    
    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ["Ubuntu", "Chrome", "20.0.04"]
    });

    // THIS IS YOUR MANUAL TRIGGER
    setTimeout(async () => {
        try {
            console.log("------------------------------------");
            console.log("🛠️  MANUAL PAIRING REQUEST SENT...");
            const code = await sock.requestPairingCode("263787994120");
            console.log("\n🔑 YOUR 8-DIGIT LINK CODE IS:");
            console.log(`>>>> ${code} <<<<\n`);
            console.log("------------------------------------");
        } catch (err) {
            console.log("❌ Failed. Retrying in 10 seconds...");
            setTimeout(startSystem, 10000);
        }
    }, 10000); // 10 second delay to ensure Render is fully ready

    sock.ev.on('creds.update', saveCreds);
}

startSystem();
