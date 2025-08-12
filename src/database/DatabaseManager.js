import sqlite3 from 'sqlite3';
import { promises as fs } from 'fs';
import path from 'path';

export class DatabaseManager {
  constructor() {
    this.dbPath = process.env.DB_PATH || './data/friction_ultimate.db';
    this.db = null;
  }

  async initialize() {
    try {
      // Créer le dossier data s'il n'existe pas
      const dataDir = path.dirname(this.dbPath);
      await fs.mkdir(dataDir, { recursive: true });

      this.db = new sqlite3.Database(this.dbPath);
      
      await this.createTables();
      console.log('💾 Database initialized successfully');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw error;
    }
  }

  async createTables() {
    const queries = [
      // Table des joueurs
      `CREATE TABLE IF NOT EXISTS players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone_number TEXT UNIQUE NOT NULL,
        username TEXT,
        registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_active DATETIME DEFAULT CURRENT_TIMESTAMP,
        is_active BOOLEAN DEFAULT 1
      )`,

      // Table des personnages
      `CREATE TABLE IF NOT EXISTS characters (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        gender TEXT CHECK(gender IN ('masculin', 'feminin')) NOT NULL,
        kingdom TEXT NOT NULL,
        order_name TEXT DEFAULT 'Neutre',
        level INTEGER DEFAULT 1,
        experience INTEGER DEFAULT 0,
        health_max INTEGER DEFAULT 100,
        health_current INTEGER DEFAULT 100,
        energy_max INTEGER DEFAULT 100,
        energy_current INTEGER DEFAULT 100,
        strength INTEGER DEFAULT 10,
        agility INTEGER DEFAULT 10,
        intelligence INTEGER DEFAULT 10,
        charisma INTEGER DEFAULT 10,
        appearance_description TEXT,
        equipment TEXT DEFAULT '[]',
        skills TEXT DEFAULT '[]',
        inventory TEXT DEFAULT '[]',
        money INTEGER DEFAULT 100,
        backstory TEXT,
        current_location TEXT DEFAULT 'Cité Fracturée',
        creation_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        is_active BOOLEAN DEFAULT 1,
        FOREIGN KEY (player_id) REFERENCES players (id)
      )`,

      // Table des sessions de jeu
      `CREATE TABLE IF NOT EXISTS game_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id TEXT,
        player_id INTEGER NOT NULL,
        character_id INTEGER NOT NULL,
        session_data TEXT DEFAULT '{}',
        last_action TEXT,
        last_action_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        is_active BOOLEAN DEFAULT 1,
        FOREIGN KEY (player_id) REFERENCES players (id),
        FOREIGN KEY (character_id) REFERENCES characters (id)
      )`,

      // Table des techniques apprises
      `CREATE TABLE IF NOT EXISTS learned_techniques (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        character_id INTEGER NOT NULL,
        technique_name TEXT NOT NULL,
        technique_type TEXT NOT NULL,
        power_level TEXT CHECK(power_level IN ('G', 'F', 'E', 'D', 'C', 'B', 'A')) DEFAULT 'G',
        learned_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (character_id) REFERENCES characters (id),
        UNIQUE(character_id, technique_name)
      )`,

      // Table des événements du monde
      `CREATE TABLE IF NOT EXISTS world_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT NOT NULL,
        participants TEXT DEFAULT '[]',
        consequences TEXT DEFAULT '{}',
        event_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        is_resolved BOOLEAN DEFAULT 0
      )`
    ];

    for (const query of queries) {
      await this.runQuery(query);
    }
  }

  runQuery(query, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(query, params, function(error) {
        if (error) {
          reject(error);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  getQuery(query, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(query, params, (error, row) => {
        if (error) {
          reject(error);
        } else {
          resolve(row);
        }
      });
    });
  }

  getAllQuery(query, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(query, params, (error, rows) => {
        if (error) {
          reject(error);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Méthodes pour les joueurs
  async createPlayer(phoneNumber, username = null) {
    const query = `INSERT INTO players (phone_number, username) VALUES (?, ?)`;
    return await this.runQuery(query, [phoneNumber, username]);
  }

  async getPlayerByPhone(phoneNumber) {
    const query = `SELECT * FROM players WHERE phone_number = ?`;
    return await this.getQuery(query, [phoneNumber]);
  }

  async updatePlayerLastActive(playerId) {
    const query = `UPDATE players SET last_active = CURRENT_TIMESTAMP WHERE id = ?`;
    return await this.runQuery(query, [playerId]);
  }

  // Méthodes pour les personnages
  async createCharacter(playerData, characterData) {
    const query = `
      INSERT INTO characters (
        player_id, name, gender, kingdom, order_name,
        appearance_description, backstory, equipment, skills, inventory
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    return await this.runQuery(query, [
      playerData.id,
      characterData.name,
      characterData.gender,
      characterData.kingdom,
      characterData.order || 'Neutre',
      characterData.appearance || '',
      characterData.backstory || '',
      JSON.stringify(characterData.equipment || []),
      JSON.stringify(characterData.skills || []),
      JSON.stringify(characterData.inventory || [])
    ]);
  }

  async getActiveCharacter(playerId) {
    const query = `
      SELECT * FROM characters 
      WHERE player_id = ? AND is_active = 1 
      ORDER BY creation_date DESC LIMIT 1
    `;
    return await this.getQuery(query, [playerId]);
  }

  async updateCharacterStats(characterId, updates) {
    const setParts = [];
    const values = [];
    
    for (const [key, value] of Object.entries(updates)) {
      setParts.push(`${key} = ?`);
      values.push(value);
    }
    
    values.push(characterId);
    
    const query = `UPDATE characters SET ${setParts.join(', ')} WHERE id = ?`;
    return await this.runQuery(query, values);
  }

  // Méthodes pour les sessions de jeu
  async createOrUpdateGameSession(groupId, playerId, characterId, sessionData = {}) {
    const existingSession = await this.getQuery(
      `SELECT id FROM game_sessions WHERE group_id = ? AND player_id = ?`,
      [groupId, playerId]
    );

    if (existingSession) {
      return await this.runQuery(
        `UPDATE game_sessions SET character_id = ?, session_data = ?, last_action_time = CURRENT_TIMESTAMP WHERE id = ?`,
        [characterId, JSON.stringify(sessionData), existingSession.id]
      );
    } else {
      return await this.runQuery(
        `INSERT INTO game_sessions (group_id, player_id, character_id, session_data) VALUES (?, ?, ?, ?)`,
        [groupId, playerId, characterId, JSON.stringify(sessionData)]
      );
    }
  }

  async getGameSession(groupId, playerId) {
    const query = `
      SELECT gs.*, c.name as character_name, c.* 
      FROM game_sessions gs
      JOIN characters c ON gs.character_id = c.id
      WHERE gs.group_id = ? AND gs.player_id = ? AND gs.is_active = 1
    `;
    return await this.getQuery(query, [groupId, playerId]);
  }

  // Méthodes pour les techniques
  async addLearnedTechnique(characterId, techniqueName, techniqueType, powerLevel = 'G') {
    const query = `
      INSERT OR REPLACE INTO learned_techniques (character_id, technique_name, technique_type, power_level)
      VALUES (?, ?, ?, ?)
    `;
    return await this.runQuery(query, [characterId, techniqueName, techniqueType, powerLevel]);
  }

  async getLearnedTechniques(characterId) {
    const query = `SELECT * FROM learned_techniques WHERE character_id = ?`;
    return await this.getAllQuery(query, [characterId]);
  }

  async hasTechnique(characterId, techniqueName) {
    const query = `SELECT COUNT(*) as count FROM learned_techniques WHERE character_id = ? AND technique_name = ?`;
    const result = await this.getQuery(query, [characterId, techniqueName]);
    return result.count > 0;
  }

  // Fermeture de la base de données
  async close() {
    if (this.db) {
      return new Promise((resolve) => {
        this.db.close((error) => {
          if (error) {
            console.error('Error closing database:', error);
          }
          resolve();
        });
      });
    }
  }
}