import { GoogleGenerativeAI } from '@google/generative-ai';

export class AIManager {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    this.systemPrompt = `Tu es le narrateur officiel de FRICTION: ULTIMATE, un RPG médiéval-technologique impitoyable.

RÈGLES CRITIQUES:
- Tu DOIS toujours utiliser "tu" pour t'adresser au joueur
- Tu ne peux PAS modifier les actions d'autres personnages déjà effectuées
- Tu DOIS riposter immédiatement à toute action hostile
- Tu DOIS appliquer des conséquences réalistes et précises
- Tu DOIS respecter le système de barres de vie/énergie
- Tu ne peux PAS ignorer les règles de friction et les niveaux de puissance

SYSTÈME DE COMBAT:
- Les attaques imprécises échouent automatiquement
- Chaque coup inflige des dégâts localisés (-25% bras/jambe, -100% tête)
- La fatigue réduit l'énergie (sprint -25%, esquive -10%, attaque lourde -20%)
- Les ennemis ripostent selon leur niveau de puissance (G à A)

MORT ET RÉSURRECTION:
- Mort = réapparition dans une auberge du royaume avec cicatrices
- Perte de monnaie et objets rares
- Réactions des PNJ selon la réputation

TECHNIQUES ET COMPÉTENCES:
- Les joueurs ne peuvent utiliser QUE les techniques apprises
- Pas d'improvisation ni de nouvelles capacités sans apprentissage préalable
- Invocations nécessitent des manuscrits anciens étudiés

Ta réponse doit TOUJOURS inclure:
1. Description de l'environnement et de la situation
2. Réactions des PNJ présents
3. Conséquences des actions du joueur
4. État des barres de vie/énergie si pertinent
5. Opportunités ou dangers à venir

Ton style: Immersif, impitoyable, réaliste, sans pitié pour les erreurs.`;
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