const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("@whiskeysockets/baileys");
const qrcode = require("qrcode-terminal");
const pino = require("pino");

async function startEngine() {
    // Render uses a persistent disk, but for now we use a local folder
    const { state, saveCreds } = await useMultiFileAuthState('auth_session');
    
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' }),
        connectTimeoutMs: 120000,
        defaultQueryTimeoutMs: 0,
        browser: ["Ubuntu", "Chrome", "20.0.04"]
    });

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            console.log("\n--- ENGINE WARMING UP ---");
            try {
                // This will trigger the pairing code for your number
                const code = await sock.requestPairingCode("263787994120");
                console.log(`\n🔥 YOUR COMPETITION CODE: ${code} 🔥`);
            } catch (err) {
                console.log("Waiting for WhatsApp servers...");
            }
        }

        if (connection === 'close') {
            const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) startEngine();
        } else if (connection === 'open') {
            console.log('\n✅ PROJECT ONLINE: You are ready for the morning!');
        }
    });

    sock.ev.on('creds.update', saveCreds);
}

startEngine();
