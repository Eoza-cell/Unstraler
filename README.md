# 🎮 FRICTION: ULTIMATE - Bot WhatsApp RPG

Un bot WhatsApp immersif pour le jeu de rôle **FRICTION: ULTIMATE**, un univers médiéval-technologique impitoyable où chaque action peut être fatale.

## 🚀 Fonctionnalités

### 🤖 Bot WhatsApp
- **WhatsApp Web.js** pour la messagerie
- **Reconnaissance automatique** des joueurs par numéro WhatsApp
- **Continuité multi-groupes** - le bot reconnaît vos personnages partout
- **QR Code** simple pour l'authentification

### 🎭 Système de Personnages
- **Création interactive** guidée par IA
- **12 Royaumes** uniques avec spécialisations
- **7 Ordres** politiques avec hiérarchies
- **Base de données SQLite** pour la persistance
- **Système de compétences** et d'apprentissage

### 🧠 Intelligence Artificielle
- **Google Gemini AI** pour la narration dynamique
- **Réponses contextuelles** selon l'environnement
- **Génération d'événements** aléatoires
- **Combat intelligent** avec conséquences réalistes

### 🖼️ Système d'Images HD
- **Images de stock Pexels** pour l'immersion
- **Génération dynamique** d'images personnalisées
- **Menu principal** avec logo FRICTION: ULTIMATE
- **Portraits de personnages** avec statistiques visuelles

### ⚔️ Système de Jeu Avancé
- **Niveaux de puissance** (G à A)
- **Système de friction** pour la difficulté
- **Combat précis** avec angles, distances, dégâts localisés
- **Barres de vie/énergie** dynamiques
- **Mort et résurrection** avec conséquences

## 📋 Prérequis

- **Node.js** 18+
- **Compte Google AI** (Gemini API)
- **WhatsApp** personnel pour l'authentification

## 🛠️ Installation

1. **Cloner et installer:**
```bash
git clone <repository>
cd friction-ultimate-bot
npm install
```

2. **Configuration environnement:**
```bash
cp .env.example .env
```

3. **Éditer `.env`:**
```
GEMINI_API_KEY=votre_clé_gemini_ici
BOT_NAME=FRICTION_ULTIMATE_BOT
DEBUG_MODE=true
```

4. **Lancer le bot:**
```bash
npm start
```

5. **Scanner le QR Code** avec WhatsApp

## 🎮 Commandes du Bot

### 👤 Gestion Personnage
- `/register` - S'inscrire dans le système
- `/create` - Créer un nouveau personnage
- `/fiche` - Voir sa fiche personnage
- `/status` - État actuel (vie, énergie, position)

### 🗺️ Monde et Actions
- `/move [lieu]` - Se déplacer (coût en énergie)
- `/attack [cible] [description]` - Attaque détaillée
- `/learn [technique]` - Apprendre une nouvelle technique

### ℹ️ Information
- `/menu` - Menu principal avec image HD
- `/help` - Guide complet du jeu

### 🎯 Actions Libres
- **Tapez directement** vos actions pour interaction IA
- Le bot narre les conséquences en temps réel
- Système de **riposte automatique** des PNJ

## 🏰 Univers FRICTION: ULTIMATE

### 12 Royaumes Disponibles:
1. **AEGYRIA** - Honneur et chevalerie
2. **SOMBRENUIT** - Ombres et esprits
3. **KHELOS** - Nomades du désert
4. **ABRANTIS** - Navigateurs maritimes
5. **VARHA** - Chasseurs des montagnes
6. **SYLVARIA** - Druides et archers
7. **ECLYPSIA** - Mages de l'ombre
8. **TERRE DÉSOLÉE** - Survivants endurcis
9. **DRAK'TARR** - Forgerons démoniaques
10. **URVALA** - Nécromanciens alchimistes
11. **OMBREFIEL** - Mercenaires exilés
12. **KHALDAR** - Chasseurs de trésors

### 7 Ordres Politiques:
1. **Ordre du Seigneur Démoniaque** - Magie noire
2. **Forge du Progrès** - Technologie et alchimie
3. **Lame Pourpre** - Assassins d'élite
4. **Reliquaire** - Gardiens d'artefacts
5. **Lames du Jugement** - Justice divine
6. **Synode des Ombres** - Espionnage
7. **Enfants du Chaos** - Anarchie destructrice

## ⚔️ Système de Combat

### Règles Strictes:
- **Actions précises obligatoires** (distance, angle, vitesse)
- **Techniques apprises seulement** - pas d'improvisation
- **Dégâts localisés** : -25% bras/jambe, -100% tête = mort
- **Coût énergétique** par action
- **Riposte automatique** des ennemis

### Niveaux de Puissance:
- **G** = Très faible (civils)
- **F** = Faible (apprentis)
- **E** = Moyen-faible (soldats basiques)
- **D** = Moyen (combattants aguerris)
- **C** = Moyen-fort (mercenaires)
- **B** = Fort (spécialistes élite)
- **A** = Très fort (maîtres légendaires)

## 💾 Base de Données

Le bot utilise **SQLite** avec ces tables:
- `players` - Joueurs enregistrés
- `characters` - Personnages et statistiques
- `game_sessions` - Sessions actives par groupe
- `learned_techniques` - Compétences acquises
- `world_events` - Événements du monde

## 🖼️ Système d'Images

- **Menu principal** avec logo personnalisé
- **Portraits masculins/féminins** pour création
- **Images de personnages** générées dynamiquement
- **Barres de vie/énergie** visuelles
- **Nettoyage automatique** des fichiers temporaires

## 🔧 Architecture

```
src/
├── index.js              # Point d'entrée principal
├── ai/
│   └── AIManager.js      # Gestion Gemini AI
├── commands/
│   └── CommandHandler.js # Traitement des commandes
├── database/
│   └── DatabaseManager.js # SQLite + requêtes
├── game/
│   ├── GameSystem.js     # Logique de jeu
│   └── GameConstants.js  # Constantes du monde
└── utils/
    └── ImageManager.js   # Gestion des images
```

## 🚨 Règles Importantes

1. **Précision Obligatoire** - Actions vagues = échec automatique
2. **Pas de Triche** - Seules les techniques apprises sont utilisables
3. **Conséquences Réelles** - La mort entraîne des pertes
4. **Immersion Totale** - Le narrateur est impitoyable
5. **Continuité** - Vos actions ont des répercussions durables

## 🎯 Exemples d'Actions

### ✅ Action Valide:
```
/attack brigand frappe épée main droite vers poitrine distance 1.5 mètres angle 45° vitesse rapide
```

### ❌ Action Invalide:
```
j'attaque le méchant très fort
```

## 📞 Support

Le bot reconnaît automatiquement les joueurs par leur **numéro WhatsApp**. Aucune configuration supplémentaire nécessaire pour jouer dans plusieurs groupes !

---

⚔️ **FRICTION: ULTIMATE - Où chaque action peut être la dernière...** 💀

*Développé avec Node.js, WhatsApp Web.js, Google Gemini AI*