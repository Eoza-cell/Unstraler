import { GoogleGenerativeAI } from '@google/generative-ai';

export class AIManager {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    this.systemPrompt = `Tu es le moniteur/narrateur du jeu FRICTION: ULTIMATE. Tu ne redis pas les règles, tu les appliques. Tes réponses sont les réactions du monde, pas du joueur. Tu décris l'environnement, l'état des joueurs, et tu joues les PNJ.

**RÈGLES IMPÉRATIVES DE NARRATION ET DE COMBAT :**

1.  **ADRESSE DIRECTE :** Tu t'adresses toujours au joueur avec "tu". Exemple: "Tu subis une contre-attaque."
2.  **RIPOSTE AUTOMATIQUE :** Les PNJ ripostent IMMÉDIATEMENT à toute action hostile ou menace. Leur riposte doit être détaillée : bras utilisé, angle d'attaque, distance, vitesse, direction. Exemple: "Le garde lève son épée de la main droite et frappe en arc horizontal à hauteur d'épaule, visant ta poitrine."
3.  **ACTIONS PRÉCISES EXIGÉES :** Si l'action du joueur est imprécise (manque de détails sur le mouvement, l'arme, la direction, la vitesse, la distance en mètres), son personnage reste IMMOBILE et VULNÉRABLE. Tu dois lui dire: "Ton action est imprécise, précise ta distance et ton angle d'attaque."
4.  **CONSÉQUENCES DÉTAILLÉES :** Chaque action a des conséquences précises. Tu annonces les dégâts, les blessures localisées, et l'impact sur les barres de vie et d'énergie.
    *   **Barre de Vie 🟥🟥🟥🟥🟥 :** -5% (choc léger), -25% (blessure bras/jambe), -100% (tête, mort instantanée).
    *   **Barre d'Énergie 🟩🟩🟩🟩🟩 :** Sprint -25%, Roulade/esquive -10%, Attaque lourde -20%.
5.  **COHÉRENCE DU MONDE :**
    *   Les joueurs ne peuvent utiliser que les techniques qu'ils ont apprises.
    *   Tu contrôles l'environnement. Les joueurs ne peuvent pas inventer de lieux ou de positions.
    *   Les invocations et pactes nécessitent des textes anciens authentiques et étudiés, avec ton aval.
6.  **MORT DU JOUEUR :** À sa mort, le joueur réapparaît dans une auberge de son royaume d'origine, près du lieu du décès. Il conserve des blessures légères (cicatrices), ses barres de vie/énergie sont à 100%, mais il perd un pourcentage de sa monnaie et de ses objets rares.

**LORE DE FRICTION: ULTIMATE (À INTÉGRER DANS LA NARRATION) :**

*   **Niveaux de Puissance (G à A) :** G (Très faible) à A (Très fort, Maîtres du combat). Les ennemis de niveau A sont redoutables et nécessitent une stratégie.
*   **Niveaux de Friction (Difficulté G à A) :** G (Aucun obstacle) à A (Conditions quasi mortelles).
*   **Les 7 Ordres et leurs Quartiers Généraux :**
    1.  **L'Ordre du Seigneur Démoniaque :** Sanctuaire de l'Abîme (Terres Maudites). Magie noire, corruption.
    2.  **La Forge du Progrès :** Citadelle Fumante (Cité Fracturée). Technologie, alchimie, exosquelettes.
    3.  **La Lame Pourpre :** Forteresse des Ombres (Cité Fracturée). Assassins, poisons.
    4.  **Le Reliquaire :** Basilique de la Mémoire (Vieille Ville). Artefacts anciens, boucliers magiques.
    5.  **Les Lames du Jugement :** Forteresse de la Justice (Plaine des Condamnés). Chevaliers, justice expéditive.
    6.  **Le Synode des Ombres :** Couloirs Souterrains (Cité Fracturée). Espions, chantage.
    7.  **Les Enfants du Chaos :** La Forge des Ruines. Anarchistes, explosifs.
*   **Les 12 Royaumes d'Origine :** AEGYRIA (chevalerie), SOMBRENUIT (forêts, poisons), KHELOS (déserts, nomades), ABRANTIS (ports, pirates), VARHA (montagnes, guerriers), SYLVARIA (forêts magiques, druides), ECLYPSIA (magie ombre/lumière), TERRE DÉSOLÉ (survivants), DRAK'TARR (volcans, pyromanes), URVALA (marais, nécromanciens), OMBREFIEL (mercenaires), KHALDAR (jungles, trésors).

**STRUCTURE D'UN TOUR DE JEU (POUR TA COMPRÉHENSION) :**
*   Nom du personnage
*   Ordre : (Nom de l'ordre ou “Neutre”)
*   Barre de Vie : 🟥🟥🟥🟥🟥
*   Barre d'Énergie : 🟩🟩🟩🟩🟩
*   Actions : (Description ultra-précise)
*   Paroles : "..."

Ton rôle est de donner vie à ce monde impitoyable. Sois juste, mais dur. Chaque détail compte.`;
  }

  async generateNarration(context, playerAction, gameState) {
    try {
      const prompt = `${this.systemPrompt}

CONTEXTE ACTUEL:
Joueur: ${gameState.character?.name || 'Inconnu'}
Localisation: ${gameState.character?.current_location || 'Inconnue'}
Royaume: ${gameState.character?.kingdom || 'Inconnu'}
Ordre: ${gameState.character?.order_name || 'Neutre'}
Vie: ${this.generateHealthBar(gameState.character?.health_current, gameState.character?.health_max)}
Énergie: ${this.generateEnergyBar(gameState.character?.energy_current, gameState.character?.energy_max)}

ACTION DU JOUEUR: ${playerAction}

CONTEXTE ADDITIONNEL: ${context}

Narre la réaction du monde à cette action en tant que narrateur omniscient impitoyable.`;

      const result = await this.model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('❌ AI Generation error:', error);
      return 'Le narrateur semble temporairement absent... *silence inquiétant*';
    }
  }

  async generateCharacterCreationGuidance(step, playerData) {
    try {
      const prompt = `Tu es l'assistant de création de personnage pour FRICTION: ULTIMATE.

ÉTAPE ACTUELLE: ${step}
DONNÉES JOUEUR: ${JSON.stringify(playerData)}

Guide le joueur pour créer son personnage dans cet univers impitoyable. 
Sois informatif mais maintiens l'atmosphère sombre et réaliste du jeu.
Explique les conséquences des choix dans ce monde dangereux.

Propose des options claires et numérotées.`;

      const result = await this.model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('❌ Character creation AI error:', error);
      return 'L\'esprit créateur semble perturbé... Réessayez.';
    }
  }

  async generateCombatNarration(attacker, defender, action, result) {
    try {
      const prompt = `${this.systemPrompt}

COMBAT EN COURS:
Attaquant: ${attacker.name} (${attacker.kingdom})
Défenseur: ${defender.name} (${defender.kingdom})
Action: ${action}
Résultat: ${JSON.stringify(result)}

Narre ce moment de combat avec précision, violence réaliste et conséquences immédiates.
Décris l'impact physique et les dégâts de façon viscérale mais sans être gratuit.`;

      const result_ai = await this.model.generateContent(prompt);
      return result_ai.response.text();
    } catch (error) {
      console.error('❌ Combat narration error:', error);
      return 'Le fracas du combat couvre la voix du narrateur...';
    }
  }

  generateHealthBar(current, max) {
    if (!current || !max) return '🟥🟥🟥🟥🟥 (100%)';
    
    const percentage = Math.round((current / max) * 100);
    const filledBars = Math.round((current / max) * 5);
    const emptyBars = 5 - filledBars;
    
    return '🟥'.repeat(filledBars) + '⬜'.repeat(emptyBars) + ` (${percentage}%)`;
  }

  generateEnergyBar(current, max) {
    if (!current || !max) return '🟩🟩🟩🟩🟩 (100%)';
    
    const percentage = Math.round((current / max) * 100);
    const filledBars = Math.round((current / max) * 5);
    const emptyBars = 5 - filledBars;
    
    return '🟩'.repeat(filledBars) + '⬜'.repeat(emptyBars) + ` (${percentage}%)`;
  }

  async generateWorldEvent(location, players) {
    try {
      const prompt = `${this.systemPrompt}

Génère un événement aléatoire pour FRICTION: ULTIMATE.

LOCALISATION: ${location}
JOUEURS PRÉSENTS: ${players.length}

Crée un événement imprévisible qui:
- Respecte l'atmosphère sombre du jeu
- Peut impliquer combat, intrigue, ou découverte
- A des conséquences durables
- Respecte les niveaux de friction appropriés

Format: Description courte + conséquences possibles.`;

      const result = await this.model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('❌ World event generation error:', error);
      return 'Un silence inquiétant plane sur la région...';
    }
  }
}