import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode-terminal';
import dotenv from 'dotenv';
import { DatabaseManager } from './database/DatabaseManager.js';
import { CommandHandler } from './commands/CommandHandler.js';
import { GameSystem } from './game/GameSystem.js';
import { ImageManager } from './utils/ImageManager.js';
import { AIManager } from './ai/AIManager.js';

dotenv.config();

class FrictionUltimateBot {
  constructor() {
    this.client = new Client({
      authStrategy: new LocalAuth({ dataPath: './session' }),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      }
    });

    this.db = new DatabaseManager();
    this.imageManager = new ImageManager();
    this.aiManager = new AIManager();
    this.gameSystem = new GameSystem(this.db, this.aiManager, this.imageManager);
    this.commandHandler = new CommandHandler(this.db, this.gameSystem, this.imageManager, this.aiManager);
    
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.client.on('qr', (qr) => {
      console.log('🔍 Scan the QR code to connect WhatsApp:');
      qrcode.generate(qr, { small: true });
    });

    this.client.on('ready', async () => {
      console.log('🚀 FRICTION: ULTIMATE Bot is ready!');
      console.log('🎮 Game System Initialized');
      await this.db.initialize();
      await this.imageManager.initialize();
      console.log('💾 Database and Images loaded');
    });

    this.client.on('authenticated', () => {
      console.log('✅ Authentication successful');
    });

    this.client.on('auth_failure', (msg) => {
      console.error('❌ Authentication failed:', msg);
    });

    this.client.on('disconnected', (reason) => {
      console.log('📱 Client was logged out:', reason);
    });

    this.client.on('message_create', async (message) => {
      if (message.fromMe || !message.body) return;

      try {
        await this.handleMessage(message);
      } catch (error) {
        console.error('❌ Error handling message:', error);
        await message.reply('🚨 Une erreur s\'est produite. Veuillez réessayer.');
      }
    });
  }

  async handleMessage(message) {
    const phoneNumber = message.from.split('@')[0];
    const messageText = message.body.trim();
    const isGroup = message.from.includes('@g.us');

    // Log pour debug
    if (process.env.DEBUG_MODE === 'true') {
      console.log(`📨 Message from ${phoneNumber}: ${messageText}`);
    }

    // Traiter les commandes
    await this.commandHandler.handleCommand(message, phoneNumber, messageText, isGroup);
  }

  async start() {
    console.log('🎯 Starting FRICTION: ULTIMATE Bot...');
    await this.client.initialize();
  }

  async stop() {
    console.log('⏹️ Stopping bot...');
    await this.client.destroy();
  }
}

// Gestion des signaux système
const bot = new FrictionUltimateBot();

process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, stopping bot...');
  await bot.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, stopping bot...');
  await bot.stop();
  process.exit(0);
});

// Démarrer le bot
bot.start().catch((error) => {
  console.error('❌ Failed to start bot:', error);
  process.exit(1);
});