export class CommandHandler {
  constructor(database, gameSystem, imageManager, aiManager) {
    this.db = database;
    this.game = gameSystem;
    this.images = imageManager;
    this.ai = aiManager;

    // États de création de personnage par utilisateur
    this.creationStates = new Map();
  }

  async handleCommand(message, phoneNumber, messageText, isGroup) {
    try {
      // Récupérer ou créer le joueur
      let player = await this.db.getPlayerByPhone(phoneNumber);
      if (!player && !messageText.startsWith('/register')) {
        await message.reply('🎮 Bienvenue dans FRICTION: ULTIMATE!\n\n' +
          'Pour commencer votre aventure, utilisez:\n' +
          '`/register` pour vous inscrire\n\n' +
          'Préparez-vous à un monde sans pitié... ⚔️');
        return;
      }

      // Mettre à jour l'activité du joueur
      if (player) {
        await this.db.updatePlayerLastActive(player.id);
      }

      // Traitement des commandes
      const commandMatch = messageText.match(/^\/(\w+)(?:\s+(.+))?/);
      
      if (commandMatch) {
        const [, command, args] = commandMatch;
        await this.executeCommand(message, player, command, args, isGroup);
      } else {
        // Message de jeu libre - traiter comme action de jeu
        if (player) {
          await this.handleGameAction(message, player, messageText, isGroup);
        }
      }
    } catch (error) {
      console.error('❌ Command handling error:', error);
      await message.reply('🚨 Une erreur est survenue. Réessayez plus tard.');
    }
  }

  async executeCommand(message, player, command, args, isGroup) {
    const phoneNumber = message.from.split('@')[0];

    switch (command.toLowerCase()) {
      case 'register':
        await this.handleRegister(message, phoneNumber, args);
        break;

      case 'create':
      case 'creer':
        await this.handleCreateCharacter(message, player);
        break;

      case 'fiche':
      case 'sheet':
        await this.handleCharacterSheet(message, player);
        break;

      case 'menu':
        await this.handleMainMenu(message);
        break;

      case 'help':
      case 'aide':
        await this.handleHelp(message);
        break;

      case 'move':
      case 'aller':
        await this.handleMove(message, player, args);
        break;

      case 'attack':
      case 'attaque':
        await this.handleAttack(message, player, args);
        break;

      case 'status':
      case 'statut':
        await this.handleStatus(message, player);
        break;

      case 'learn':
      case 'apprendre':
        await this.handleLearnTechnique(message, player, args);
        break;

      default:
        await message.reply('❓ Commande inconnue. Utilisez `/help` pour voir les commandes disponibles.');
        break;
    }
  }

  async handleRegister(message, phoneNumber, username) {
    try {
      // Vérifier si déjà enregistré
      const existingPlayer = await this.db.getPlayerByPhone(phoneNumber);
      if (existingPlayer) {
        await message.reply('✅ Tu es déjà enregistré dans FRICTION: ULTIMATE!\n' +
          'Utilise `/menu` pour accéder aux options.');
        return;
      }

      // Créer le joueur
      await this.db.createPlayer(phoneNumber, username || null);
      
      // Envoyer l'image du menu avec le message de bienvenue
      const menuImage = await this.images.getMainMenuImage();
      
      await message.reply('🎉 **BIENVENUE DANS FRICTION: ULTIMATE** 🎉\n\n' +
        '⚔️ Tu viens de pénétrer dans le monde le plus impitoyable jamais créé.\n\n' +
        '**Commandes essentielles:**\n' +
        '• `/create` - Créer ton personnage\n' +
        '• `/menu` - Accéder au menu principal\n' +
        '• `/help` - Liste complète des commandes\n\n' +
        '💀 **ATTENTION:** Dans FRICTION: ULTIMATE, chaque action compte.\n' +
        'Une seule erreur peut être fatale...\n\n' +
        '🎯 Commence par créer ton personnage avec `/create`');

      // Envoyer l'image du menu
      if (menuImage) {
        await message.reply(menuImage);
      }

    } catch (error) {
      console.error('❌ Registration error:', error);
      await message.reply('❌ Erreur lors de l\'inscription. Réessayez.');
    }
  }

  async handleCreateCharacter(message, player) {
    if (!player) return;

    // Vérifier si le joueur a déjà un personnage actif
    const existingCharacter = await this.db.getActiveCharacter(player.id);
    if (existingCharacter) {
      await message.reply('⚠️ Tu possèdes déjà un personnage actif !\n\n' +
        `**${existingCharacter.name}** - ${existingCharacter.kingdom}\n\n` +
        'Utilise `/fiche` pour voir ses détails.');
      return;
    }

    // Démarrer le processus de création
    this.creationStates.set(player.id, {
      step: 'name',
      data: {}
    });

    const characterImages = await this.images.getCharacterCreationImages();
    
    await message.reply('🎭 **CRÉATION DE PERSONNAGE** 🎭\n\n' +
      '⚔️ Dans FRICTION: ULTIMATE, ton personnage détermine ton destin.\n\n' +
      '**Étape 1: Nom du personnage**\n' +
      'Choisis un nom qui inspirera la terreur ou le respect.\n' +
      '(Entre 2 et 20 caractères)\n\n' +
      '💀 Souviens-toi: ici, le nom que tu portes peut devenir légendaire... ou être oublié dans le sang.');

    // Envoyer images de référence
    if (characterImages.male) await message.reply(characterImages.male);
    if (characterImages.female) await message.reply(characterImages.female);
  }

  async handleCharacterCreationStep(message, player, input) {
    const state = this.creationStates.get(player.id);
    if (!state) return false;

    switch (state.step) {
      case 'name':
        return await this.handleNameStep(message, player, input, state);
      case 'gender':
        return await this.handleGenderStep(message, player, input, state);
      case 'kingdom':
        return await this.handleKingdomStep(message, player, input, state);
      case 'order':
        return await this.handleOrderStep(message, player, input, state);
      case 'appearance':
        return await this.handleAppearanceStep(message, player, input, state);
      case 'backstory':
        return await this.handleBackstoryStep(message, player, input, state);
    }
    return false;
  }

  async handleNameStep(message, player, input, state) {
    const name = input.trim();
    
    if (name.length < 2 || name.length > 20) {
      await message.reply('❌ Le nom doit contenir entre 2 et 20 caractères.');
      return true;
    }

    state.data.name = name;
    state.step = 'gender';

    await message.reply(`✅ **${name}**, un nom qui marquera cette époque...\n\n` +
      '**Étape 2: Genre du personnage**\n\n' +
      'Réponds par:\n' +
      '• `masculin` ou `m`\n' +
      '• `feminin` ou `f`\n\n' +
      '⚔️ Dans FRICTION: ULTIMATE, hommes et femmes sont égaux devant la mort...');

    return true;
  }

  async handleGenderStep(message, player, input, state) {
    const gender = input.trim().toLowerCase();
    let selectedGender;

    if (gender === 'masculin' || gender === 'm') {
      selectedGender = 'masculin';
    } else if (gender === 'feminin' || gender === 'f') {
      selectedGender = 'feminin';
    } else {
      await message.reply('❌ Réponds par `masculin`/`m` ou `feminin`/`f`');
      return true;
    }

    state.data.gender = selectedGender;
    state.step = 'kingdom';

    // Générer la liste des royaumes
    const kingdomList = Object.entries(this.game.constants.KINGDOMS)
      .map(([key, kingdom], index) => `${index + 1}. **${kingdom.name}**\n   ${kingdom.description}`)
      .join('\n\n');

    await message.reply(`⚔️ **Étape 3: Royaume d'origine**\n\n` +
      'Choisis ton royaume natal. Chacun offre des spécialisations uniques:\n\n' +
      kingdomList + '\n\n' +
      '**Réponds par le numéro (1-12) ou le nom du royaume.**\n\n' +
      '💀 Ton choix détermine tes compétences de base et ton lieu de respawn...');

    return true;
  }

  async handleKingdomStep(message, player, input, state) {
    const kingdoms = Object.keys(this.game.constants.KINGDOMS);
    let selectedKingdom;

    // Vérifier si c'est un numéro
    const numChoice = parseInt(input.trim());
    if (numChoice >= 1 && numChoice <= kingdoms.length) {
      selectedKingdom = kingdoms[numChoice - 1];
    } else {
      // Chercher par nom
      const inputName = input.trim().toUpperCase();
      selectedKingdom = kingdoms.find(k => 
        this.game.constants.KINGDOMS[k].name.toUpperCase() === inputName ||
        k === inputName
      );
    }

    if (!selectedKingdom) {
      await message.reply('❌ Royaume invalide. Utilise le numéro (1-12) ou le nom exact.');
      return true;
    }

    state.data.kingdom = selectedKingdom;
    state.step = 'order';

    const kingdomInfo = this.game.constants.KINGDOMS[selectedKingdom];
    
    // Générer la liste des ordres
    const orderList = Object.entries(this.game.constants.ORDERS)
      .map(([key, order], index) => `${index + 1}. **${order.name}**\n   ${order.description}`)
      .join('\n\n');

    await message.reply(`✅ **${kingdomInfo.name}** - ${kingdomInfo.description}\n\n` +
      `⚔️ **Étape 4: Ordre**\n\n` +
      'Les Ordres dominent la Cité Fracturée. Choisis ton allégeance:\n\n' +
      orderList + '\n\n' +
      '0. **Neutre** - Aucun ordre (plus difficile mais plus libre)\n\n' +
      '**Réponds par le numéro (0-7).**\n\n' +
      '🩸 ATTENTION: Ton ordre détermine tes alliés... et tes ennemis mortels.');

    return true;
  }

  async handleOrderStep(message, player, input, state) {
    const orders = Object.keys(this.game.constants.ORDERS);
    let selectedOrder = 'Neutre';

    const numChoice = parseInt(input.trim());
    if (numChoice >= 1 && numChoice <= orders.length) {
      selectedOrder = orders[numChoice - 1];
    } else if (numChoice !== 0) {
      await message.reply('❌ Choix invalide. Utilise un numéro entre 0 et 7.');
      return true;
    }

    state.data.order = selectedOrder;
    state.step = 'appearance';

    const orderInfo = selectedOrder !== 'Neutre' ? 
      this.game.constants.ORDERS[selectedOrder] : 
      { name: 'Neutre', description: 'Sans allégeance particulière' };

    await message.reply(`✅ **${orderInfo.name}**\n\n` +
      `⚔️ **Étape 5: Apparence**\n\n` +
      'Décris l\'apparence de ton personnage.\n' +
      'Cette description sera visible par les autres joueurs.\n\n' +
      '**Exemple:**\n' +
      '"Guerrier aux cheveux noirs, cicatrice sur la joue gauche, yeux verts perçants, armure de cuir sombre."\n\n' +
      '💀 Dans ce monde brutal, l\'apparence peut intimider... ou attirer les prédateurs.');

    return true;
  }

  async handleAppearanceStep(message, player, input, state) {
    if (input.trim().length < 10) {
      await message.reply('❌ Description trop courte. Minimum 10 caractères.');
      return true;
    }

    state.data.appearance = input.trim();
    state.step = 'backstory';

    await message.reply(`⚔️ **Étape 6: Histoire personnelle**\n\n` +
      'Raconte brièvement le passé de ton personnage.\n' +
      'Pourquoi est-il arrivé dans la Cité Fracturée ?\n\n' +
      '**Exemple:**\n' +
      '"Ancien garde royal exilé après avoir refusé d\'exécuter des innocents. Cherche rédemption dans ce monde sans loi."\n\n' +
      '🩸 Ton passé peut revenir te hanter... ou t\'ouvrir des portes.');

    return true;
  }

  async handleBackstoryStep(message, player, input, state) {
    if (input.trim().length < 10) {
      await message.reply('❌ Histoire trop courte. Minimum 10 caractères.');
      return true;
    }

    state.data.backstory = input.trim();

    // Finaliser la création
    try {
      const result = await this.game.createCharacter(player.id, state.data);
      
      if (result) {
        // Nettoyer l'état
        this.creationStates.delete(player.id);

        // Récupérer le personnage créé
        const character = await this.db.getActiveCharacter(player.id);
        
        await message.reply(`🎉 **${state.data.name} EST NÉ(E) !** 🎉\n\n` +
          `**Récapitulatif:**\n` +
          `• Nom: ${state.data.name}\n` +
          `• Genre: ${state.data.gender}\n` +
          `• Royaume: ${this.game.constants.KINGDOMS[state.data.kingdom].name}\n` +
          `• Ordre: ${state.data.order === 'Neutre' ? 'Neutre' : this.game.constants.ORDERS[state.data.order].name}\n\n` +
          `📍 Tu apparais dans la **Cité Fracturée**, au cœur du chaos...\n\n` +
          `⚔️ **Commandes de survie:**\n` +
          `• \`/fiche\` - Voir ton personnage\n` +
          `• \`/move [lieu]\` - Te déplacer\n` +
          `• \`/status\` - État actuel\n\n` +
          `💀 **FRICTION: ULTIMATE commence maintenant...**\n` +
          `Que les dés du destin roulent !`);

        // Envoyer l'image personnalisée du personnage
        const characterImage = await this.images.getCharacterImage(character);
        if (characterImage) {
          await message.reply(characterImage);
        }

      } else {
        await message.reply('❌ Erreur lors de la création du personnage. Réessayez.');
      }
    } catch (error) {
      console.error('❌ Character creation final error:', error);
      await message.reply('❌ Erreur lors de la finalisation. Réessayez.');
    }

    return true;
  }

  async handleCharacterSheet(message, player) {
    if (!player) return;

    const character = await this.db.getActiveCharacter(player.id);
    if (!character) {
      await message.reply('❌ Tu n\'as pas de personnage actif.\nUtilise `/create` pour en créer un.');
      return;
    }

    const characterSheet = await this.game.generateCharacterSheet(character);
    await message.reply(characterSheet);

    // Envoyer l'image du personnage
    const characterImage = await this.images.getCharacterImage(character);
    if (characterImage) {
      await message.reply(characterImage);
    }
  }

  async handleMainMenu(message) {
    const menuImage = await this.images.getMainMenuImage();
    
    const menuText = `🎮 **FRICTION: ULTIMATE - MENU PRINCIPAL** 🎮\n\n` +
      `⚔️ **COMMANDES DISPONIBLES:**\n\n` +
      `**👤 Personnage:**\n` +
      `• \`/create\` - Créer un personnage\n` +
      `• \`/fiche\` - Voir la fiche personnage\n` +
      `• \`/status\` - État actuel\n\n` +
      `**🗺️ Monde:**\n` +
      `• \`/move [lieu]\` - Se déplacer\n` +
      `• \`/attack [cible]\` - Attaquer\n\n` +
      `**📚 Apprentissage:**\n` +
      `• \`/learn [technique]\` - Apprendre une technique\n\n` +
      `**ℹ️ Aide:**\n` +
      `• \`/help\` - Aide détaillée\n` +
      `• \`/menu\` - Ce menu\n\n` +
      `💀 **Souviens-toi:** Dans FRICTION: ULTIMATE, chaque décision peut être la dernière...`;

    await message.reply(menuText);

    if (menuImage) {
      await message.reply(menuImage);
    }
  }

  async handleHelp(message) {
    const helpText = `📖 **GUIDE FRICTION: ULTIMATE** 📖\n\n` +
      `**🎯 RÈGLES DE BASE:**\n` +
      `• Chaque action doit être précise (distance, angle, vitesse)\n` +
      `• Tu ne peux utiliser que les techniques apprises\n` +
      `• Les barres de vie/énergie sont critiques\n` +
      `• La mort = respawn dans une auberge avec pertes\n\n` +
      `**⚔️ COMBAT:**\n` +
      `• \`/attack [cible] [description]\` - Attaque détaillée\n` +
      `• Précise: distance, direction, partie visée\n` +
      `• Exemple: "/attack gobelin frappe épée main droite vers poitrine 1.5 mètres angle 45°"\n\n` +
      `**🗺️ DÉPLACEMENT:**\n` +
      `• \`/move [lieu]\` - Se déplacer\n` +
      `• Coût en énergie selon la méthode\n` +
      `• Marche: -5%, Course: -15%, Sprint: -25%\n\n` +
      `**📊 NIVEAUX DE PUISSANCE:**\n` +
      `G = Très faible, F = Faible, E = Moyen-faible\n` +
      `D = Moyen, C = Moyen-fort, B = Fort, A = Très fort\n\n` +
      `**🏛️ ORDRES:**\n` +
      `7 ordres s'affrontent dans la Cité Fracturée\n` +
      `Chacun a ses ennemis, alliés et compétences\n\n` +
      `💀 **FRICTION: ULTIMATE ne pardonne aucune erreur !**`;

    await message.reply(helpText);
  }

  async handleMove(message, player, destination) {
    if (!player) return;

    const character = await this.db.getActiveCharacter(player.id);
    if (!character) {
      await message.reply('❌ Crée un personnage avec `/create` d\'abord.');
      return;
    }

    if (!destination) {
      await message.reply('❌ Précise une destination.\nExemple: `/move Quartier Noble`');
      return;
    }

    const result = await this.game.processMovement(character, destination.trim());
    
    if (result.success) {
      await message.reply(`🚶 **Déplacement réussi**\n\n` +
        `📍 Tu es maintenant à: **${result.location}**\n` +
        `⚡ Énergie consommée: ${result.energyCost}%\n\n` +
        result.narration);
    } else {
      await message.reply(`❌ **Déplacement impossible**\n\n${result.message}`);
    }
  }

  async handleAttack(message, player, args) {
    if (!player) return;

    const character = await this.db.getActiveCharacter(player.id);
    if (!character) {
      await message.reply('❌ Crée un personnage avec `/create` d\'abord.');
      return;
    }

    if (!args) {
      await message.reply('❌ Décris ton attaque en détail.\n\n' +
        'Exemple: `/attack gobelin frappe épée main droite vers poitrine 1.5 mètres angle 45°`\n\n' +
        '⚠️ Les attaques imprécises échouent automatiquement !');
      return;
    }

    // Parser l'action d'attaque
    const action = {
      description: args,
      technique: null // À extraire de la description si mention d'une technique spéciale
    };

    // Pour cette démo, on simule un combat contre un PNJ
    const mockTarget = {
      id: 9999,
      name: 'Brigand Local',
      health_current: 75,
      health_max: 100,
      power_level: 'E'
    };

    const result = await this.game.processCombatAction(character, mockTarget.id, action);

    if (result.success) {
      await message.reply(`⚔️ **COMBAT !**\n\n` +
        `🎯 Attaque contre: **${mockTarget.name}**\n\n` +
        result.narration + '\n\n' +
        `💥 Dégâts infligés: ${result.result.damage} (${result.result.location})\n` +
        `⚡ Énergie consommée: ${result.result.energyCost}%`);
    } else {
      await message.reply(`❌ **Attaque échouée**\n\n${result.message}`);
    }
  }

  async handleStatus(message, player) {
    if (!player) return;

    const character = await this.db.getActiveCharacter(player.id);
    if (!character) {
      await message.reply('❌ Crée un personnage avec `/create` d\'abord.');
      return;
    }

    const healthBar = this.ai.generateHealthBar(character.health_current, character.health_max);
    const energyBar = this.ai.generateEnergyBar(character.energy_current, character.energy_max);

    await message.reply(`📊 **ÉTAT DE ${character.name.toUpperCase()}**\n\n` +
      `💚 Vie: ${healthBar}\n` +
      `⚡ Énergie: ${energyBar}\n` +
      `📍 Position: ${character.current_location}\n` +
      `🏛️ Ordre: ${character.order_name}\n` +
      `👑 Royaume: ${character.kingdom}\n\n` +
      `💪 Force: ${character.strength}\n` +
      `🏃 Agilité: ${character.agility}\n` +
      `🧠 Intelligence: ${character.intelligence}\n` +
      `💬 Charisme: ${character.charisma}`);
  }

  async handleLearnTechnique(message, player, techniqueName) {
    if (!player) return;

    const character = await this.db.getActiveCharacter(player.id);
    if (!character) {
      await message.reply('❌ Crée un personnage avec `/create` d\'abord.');
      return;
    }

    if (!techniqueName) {
      await message.reply('❌ Précise une technique à apprendre.\nExemple: `/learn Coup Fatal`');
      return;
    }

    const result = await this.game.learnTechnique(character.id, techniqueName.trim());
    
    if (result.success) {
      await message.reply(`🎓 **TECHNIQUE APPRISE !**\n\n${result.message}`);
    } else {
      await message.reply(`❌ **Apprentissage impossible**\n\n${result.message}`);
    }
  }

  async handleGameAction(message, player, action, isGroup) {
    // Vérifier si c'est une étape de création de personnage
    if (this.creationStates.has(player.id)) {
      const handled = await this.handleCharacterCreationStep(message, player, action);
      if (handled) return;
    }

    // Sinon, traiter comme action de jeu libre
    const character = await this.db.getActiveCharacter(player.id);
    if (!character) {
      await message.reply('❌ Crée un personnage avec `/create` avant de jouer.');
      return;
    }

    // Générer une réponse AI basée sur l'action du joueur
    const context = `Le joueur ${character.name} (${character.kingdom}) effectue l'action suivante dans ${character.current_location}`;
    const narration = await this.ai.generateNarration(context, action, { character });

    await message.reply(`🎭 **${character.name}**\n\n${narration}`);
  }
}