import { GameConstants } from './GameConstants.js';

export class GameSystem {
  constructor(database, aiManager, imageManager) {
    this.db = database;
    this.ai = aiManager;
    this.images = imageManager;
    this.constants = new GameConstants();
  }

  // Création de personnage
  async createCharacter(playerId, characterData) {
    try {
      // Validation des données
      if (!this.validateCharacterData(characterData)) {
        throw new Error('Données de personnage invalides');
      }

      // Créer le personnage dans la base
      const result = await this.db.createCharacter({ id: playerId }, characterData);
      
      // Ajouter les compétences de base selon le royaume
      await this.addStartingSkills(result.id, characterData.kingdom, characterData.order);

      return result;
    } catch (error) {
      console.error('❌ Character creation error:', error);
      throw error;
    }
  }

  validateCharacterData(data) {
    return data.name && 
           data.gender && 
           data.kingdom && 
           this.constants.KINGDOMS[data.kingdom] &&
           data.name.length >= 2 && 
           data.name.length <= 20;
  }

  async addStartingSkills(characterId, kingdom, order) {
    const kingdomSkills = this.constants.KINGDOM_STARTING_SKILLS[kingdom] || [];
    const orderSkills = this.constants.ORDER_STARTING_SKILLS[order] || [];

    const allSkills = [...kingdomSkills, ...orderSkills];

    for (const skill of allSkills) {
      await this.db.addLearnedTechnique(
        characterId, 
        skill.name, 
        skill.type, 
        skill.powerLevel || 'G'
      );
    }
  }

  // Système de combat
  async processCombatAction(attacker, targetId, action) {
    try {
      const target = await this.db.getQuery(
        'SELECT * FROM characters WHERE id = ?', 
        [targetId]
      );

      if (!target) {
        return { success: false, message: 'Cible introuvable' };
      }

      // Vérifier si l'attaquant possède la technique
      const hasRequiredTechnique = await this.validateTechnique(attacker.id, action.technique);
      if (!hasRequiredTechnique) {
        return { 
          success: false, 
          message: 'Tu ne maîtrises pas cette technique !' 
        };
      }

      // Calculer les dégâts selon la précision de l'action
      const combatResult = this.calculateCombatResult(attacker, target, action);

      // Appliquer les dégâts
      await this.applyDamage(target.id, combatResult.damage, combatResult.location);

      // Décrémenter l'énergie de l'attaquant
      await this.modifyEnergy(attacker.id, -combatResult.energyCost);

      // Générer la narration AI
      const narration = await this.ai.generateCombatNarration(
        attacker, target, action, combatResult
      );

      return {
        success: true,
        result: combatResult,
        narration: narration
      };

    } catch (error) {
      console.error('❌ Combat processing error:', error);
      return { success: false, message: 'Erreur de combat' };
    }
  }

  calculateCombatResult(attacker, target, action) {
    // Système de calcul de dégâts basé sur la précision
    let baseDamage = 10;
    let energyCost = 10;
    let hitLocation = 'corps';

    // Modificateurs selon la précision de l'action
    const precision = this.evaluateActionPrecision(action);
    
    if (precision < 0.3) {
      return { damage: 0, location: 'manqué', energyCost: energyCost };
    }

    // Dégâts selon la zone touchée
    if (action.description.includes('tête') || action.description.includes('cou')) {
      baseDamage = 100; // Mort instantanée
      hitLocation = 'tête';
    } else if (action.description.includes('bras') || action.description.includes('jambe')) {
      baseDamage = 25;
      hitLocation = action.description.includes('bras') ? 'bras' : 'jambe';
    }

    // Modificateur selon les stats
    const strengthMod = (attacker.strength || 10) / 10;
    const finalDamage = Math.round(baseDamage * precision * strengthMod);

    return {
      damage: finalDamage,
      location: hitLocation,
      energyCost: energyCost,
      precision: precision
    };
  }

  evaluateActionPrecision(action) {
    let precision = 0.5; // Base
    const desc = action.description.toLowerCase();

    // Bonus pour précision
    if (desc.includes('distance') && desc.includes('mètre')) precision += 0.2;
    if (desc.includes('angle') || desc.includes('°')) precision += 0.15;
    if (desc.includes('vitesse')) precision += 0.1;
    if (desc.includes('direction')) precision += 0.1;

    return Math.min(precision, 1.0);
  }

  async validateTechnique(characterId, techniqueName) {
    if (!techniqueName) return true; // Actions de base
    return await this.db.hasTechnique(characterId, techniqueName);
  }

  async applyDamage(characterId, damage, location) {
    const character = await this.db.getQuery(
      'SELECT health_current FROM characters WHERE id = ?',
      [characterId]
    );

    let newHealth = character.health_current - damage;
    if (newHealth < 0) newHealth = 0;

    await this.db.updateCharacterStats(characterId, {
      health_current: newHealth
    });

    // Gérer la mort
    if (newHealth <= 0) {
      await this.handleCharacterDeath(characterId);
    }

    return { newHealth, died: newHealth <= 0 };
  }

  async handleCharacterDeath(characterId) {
    const character = await this.db.getQuery(
      'SELECT * FROM characters WHERE id = ?',
      [characterId]
    );

    // 1. Pénalité sur l'argent : perte de 25%
    const moneyLost = Math.floor(character.money * 0.25);
    const newMoney = character.money - moneyLost;

    // 2. Pénalité sur l'inventaire : perte d'un objet aléatoire (s'il y en a)
    let inventory = JSON.parse(character.inventory);
    let itemLost = null;
    if (inventory.length > 0) {
      const lostItemIndex = Math.floor(Math.random() * inventory.length);
      itemLost = inventory.splice(lostItemIndex, 1)[0];
    }
    const newInventory = JSON.stringify(inventory);

    // 3. Respawn dans une auberge du royaume
    const respawnLocation = this.constants.KINGDOM_RESPAWN_LOCATIONS[character.kingdom] || 'Une auberge miteuse';
    
    await this.db.updateCharacterStats(characterId, {
      health_current: character.health_max,
      energy_current: character.energy_max,
      current_location: respawnLocation,
      money: newMoney,
      inventory: newInventory
    });

    // TODO: Inform the player about what they lost
    console.log(`Player ${character.name} died. Lost ${moneyLost} money and item: ${itemLost ? itemLost.name : 'nothing'}.`);
  }

  async modifyEnergy(characterId, change) {
    const character = await this.db.getQuery(
      'SELECT energy_current, energy_max FROM characters WHERE id = ?',
      [characterId]
    );

    let newEnergy = character.energy_current + change;
    if (newEnergy < 0) newEnergy = 0;
    if (newEnergy > character.energy_max) newEnergy = character.energy_max;

    await this.db.updateCharacterStats(characterId, {
      energy_current: newEnergy
    });

    return newEnergy;
  }

  // Mouvement et exploration
  async processMovement(character, destination, method = 'marche') {
    const energyCost = this.calculateMovementEnergy(method);
    
    if (character.energy_current < energyCost) {
      return {
        success: false,
        message: 'Tu es trop fatigué pour te déplacer ainsi.'
      };
    }

    // Vérifier la destination
    if (!this.isValidLocation(destination)) {
      return {
        success: false,
        message: 'Cette destination n\'existe pas.'
      };
    }

    // Appliquer le coût énergétique
    await this.modifyEnergy(character.id, -energyCost);

    // Mettre à jour la position
    await this.db.updateCharacterStats(character.id, {
      current_location: destination
    });

    // Générer événement aléatoire potentiel
    const randomEvent = Math.random();
    let eventNarration = '';

    if (randomEvent < 0.3) { // 30% de chance d'événement
      eventNarration = await this.ai.generateWorldEvent(destination, [character]);
    }

    const narration = await this.ai.generateNarration(
      `Le joueur se déplace vers ${destination} en ${method}`,
      `Se diriger vers ${destination}`,
      { character }
    );

    return {
      success: true,
      location: destination,
      energyCost,
      narration: narration + (eventNarration ? '\n\n' + eventNarration : '')
    };
  }

  calculateMovementEnergy(method) {
    const costs = {
      'marche': 5,
      'course': 15,
      'sprint': 25,
      'rampement': 10
    };
    return costs[method] || 5;
  }

  isValidLocation(location) {
    return this.constants.VALID_LOCATIONS.includes(location);
  }

  // Génération de fiche personnage
  async generateCharacterSheet(character) {
    const techniques = await this.db.getLearnedTechniques(character.id);
    const healthBar = this.ai.generateHealthBar(character.health_current, character.health_max);
    const energyBar = this.ai.generateEnergyBar(character.energy_current, character.energy_max);

    return `
🎭 **FICHE DE ${character.name.toUpperCase()}**

**Informations Générales:**
• Nom: ${character.name}
• Genre: ${character.gender}
• Royaume: ${character.kingdom}
• Ordre: ${character.order_name}
• Niveau: ${character.level}

**Statistiques:**
• Vie: ${healthBar}
• Énergie: ${energyBar}
• Force: ${character.strength}
• Agilité: ${character.agility}  
• Intelligence: ${character.intelligence}
• Charisme: ${character.charisma}

**Localisation:** ${character.current_location}

**Techniques Maîtrisées:** (${techniques.length})
${techniques.map(t => `• ${t.technique_name} (${t.power_level})`).join('\n')}

**Apparence:** ${character.appearance_description || 'Non décrite'}

**Histoire:** ${character.backstory || 'Mystérieuse'}

📊 **Expérience:** ${character.experience} XP
`;
  }

  // Système d'apprentissage
  async learnTechnique(character, techniqueName) {
    const canLearn = await this.checkLearningRequirements(character, techniqueName);
    
    if (!canLearn.success) {
      return canLearn;
    }

    // Ajouter la technique
    await this.db.addLearnedTechnique(
      character.id,
      techniqueName,
      canLearn.techniqueData.type,
      canLearn.techniqueData.powerLevel
    );

    return {
      success: true,
      message: `Tu as appris la technique: **${techniqueName}** !`
    };
  }

  async checkLearningRequirements(character, techniqueName) {
    const technique = this.constants.TECHNIQUES[techniqueName];

    if (!technique) {
      return { success: false, message: 'Cette technique est inconnue du monde.' };
    }

    const requirements = technique.requirements;
    if (!requirements) {
      return { success: true, techniqueData: technique }; // No requirements
    }

    if (requirements.level && character.level < requirements.level) {
      return { success: false, message: `Niveau insuffisant. Requis: ${requirements.level}, Tu as: ${character.level}.` };
    }
    if (requirements.strength && character.strength < requirements.strength) {
      return { success: false, message: `Force insuffisante. Requis: ${requirements.strength}, Tu as: ${character.strength}.` };
    }
    if (requirements.intelligence && character.intelligence < requirements.intelligence) {
      return { success: false, message: `Intelligence insuffisante. Requis: ${requirements.intelligence}, Tu as: ${character.intelligence}.` };
    }
    if (requirements.agility && character.agility < requirements.agility) {
      return { success: false, message: `Agilité insuffisante. Requis: ${requirements.agility}, Tu as: ${character.agility}.` };
    }
    // TODO: Add item requirement check (e.g., needs a specific book from inventory)

    return {
      success: true,
      techniqueData: technique
    };
  }
}