export class GameConstants {
  constructor() {
    this.KINGDOMS = {
      'AEGYRIA': {
        name: 'Aegyria',
        description: 'Royaume de l\'honneur et de la chevalerie',
        geography: 'Grandes plaines fertiles bordées par des montagnes de fer',
        specialties: ['Armures lourdes', 'Épées à deux mains', 'Prières de protection'],
        respawnLocation: 'Forteresse Dorée d\'Aegyria'
      },
      'SOMBRENUIT': {
        name: 'Sombrenuit',
        description: 'Royaume des ombres et des esprits',
        geography: 'Forêts denses, brumeuses et marécageuses',
        specialties: ['Poisons', 'Dagues courbes', 'Arbalètes silencieuses'],
        respawnLocation: 'Auberge de la Lune Noire'
      },
      'KHELOS': {
        name: 'Khelos',
        description: 'Royaume des nomades du désert',
        geography: 'Déserts brûlants ponctués d\'oasis',
        specialties: ['Sabres courbes', 'Arcs rapides', 'Navigation désertique'],
        respawnLocation: 'Oasis des Voyageurs Éternels'
      },
      'ABRANTIS': {
        name: 'Abrantis',
        description: 'Royaume maritime des navigateurs',
        geography: 'Cités portuaires fortifiées',
        specialties: ['Harpons', 'Épées courtes', 'Navigation'],
        respawnLocation: 'Taverne du Kraken Salé'
      },
      'VARHA': {
        name: 'Varha',
        description: 'Royaume des chasseurs de montagnes',
        geography: 'Chaînes montagneuses enneigées',
        specialties: ['Haches lourdes', 'Boucliers renforcés', 'Survie en montagne'],
        respawnLocation: 'Refuge de l\'Ours Blanc'
      },
      'SYLVARIA': {
        name: 'Sylvaria',
        description: 'Royaume des druides et archers',
        geography: 'Vastes forêts magiques',
        specialties: ['Arcs longs', 'Flèches enchantées', 'Magie naturelle'],
        respawnLocation: 'Clairière des Esprits Anciens'
      },
      'ECLYPSIA': {
        name: 'Eclypsia',
        description: 'Royaume des mages de l\'ombre',
        geography: 'Terres sombres sous éclipses perpétuelles',
        specialties: ['Magie de l\'ombre', 'Orbes ténébreuses', 'Portails'],
        respawnLocation: 'Sanctuaire de l\'Eclipse Éternelle'
      },
      'TERREDESOLEE': {
        name: 'Terre Désolée',
        description: 'Royaume des survivants',
        geography: 'Étendues désertiques et rocheuses',
        specialties: ['Fusils artisanaux', 'Armures de fortune', 'Attaques éclair'],
        respawnLocation: 'Campement des Survivants'
      },
      'DRAKTARR': {
        name: 'Drak\'Tarr',
        description: 'Royaume des forgerons démoniaques',
        geography: 'Pics volcaniques et lacs de lave',
        specialties: ['Lames noires', 'Canons à feu', 'Grenades alchimiques'],
        respawnLocation: 'Forge du Dragon Noir'
      },
      'URVALA': {
        name: 'Urvala',
        description: 'Royaume des alchimistes nécromanciens',
        geography: 'Collines brumeuses et marais fétides',
        specialties: ['Sceaux', 'Golems', 'Nécromancie'],
        respawnLocation: 'Laboratoire des Âmes Perdues'
      },
      'OMBREFIEL': {
        name: 'Ombrefiel',
        description: 'Royaume des mercenaires',
        geography: 'Plaines balayées par le vent',
        specialties: ['Épées bâtardes', 'Arbalètes lourdes', 'Tactiques de siège'],
        respawnLocation: 'Caserne des Épées Perdues'
      },
      'KHALDAR': {
        name: 'Khaldar',
        description: 'Royaume des chasseurs de trésors',
        geography: 'Archipels tropicaux et jungles',
        specialties: ['Coutelas', 'Sarbacanes', 'Pièges artisanaux'],
        respawnLocation: 'Port des Aventuriers'
      }
    };

    this.ORDERS = {
      'SEIGNEUR_DEMONIAQUE': {
        name: 'L\'Ordre du Seigneur Démoniaque',
        description: 'Secte occulte exploitant la magie noire',
        hierarchy: ['Seigneur Démoniaque', 'Commandants Démoniaques', 'Adeptes'],
        location: 'Sanctuaire de l\'Abîme',
        specialties: ['Invocation démoniaque', 'Corruption', 'Rituels interdits']
      },
      'FORGE_PROGRES': {
        name: 'La Forge du Progrès',
        description: 'Ingénieurs mêlant technologie et alchimie',
        hierarchy: ['Grand Ingénieur', 'Maîtres Artisans', 'Apprentis'],
        location: 'Citadelle Fumante',
        specialties: ['Exosquelettes', 'Pièges mécaniques', 'Explosifs à vapeur']
      },
      'LAME_POURPRE': {
        name: 'La Lame Pourpre',
        description: 'Assassins implacables experts en meurtre silencieux',
        hierarchy: ['Maître-Lame', 'Ombres Silencieuses', 'Lames Novices'],
        location: 'Forteresse des Ombres',
        specialties: ['Dagues', 'Poisons', 'Techniques de disparition']
      },
      'RELIQUAIRE': {
        name: 'Le Reliquaire',
        description: 'Ordre mystique protégeant les artefacts anciens',
        hierarchy: ['Grand Prêtre', 'Gardiens des Reliques', 'Initiés'],
        location: 'Basilique de la Mémoire',
        specialties: ['Parchemins anciens', 'Boucliers magiques', 'Purification']
      },
      'LAMES_JUGEMENT': {
        name: 'Les Lames du Jugement',
        description: 'Ordre chevaleresque de justice divine',
        hierarchy: ['Grand Croisé', 'Chevaliers Juges', 'Écuyers'],
        location: 'Forteresse de la Justice',
        specialties: ['Lames sacrées', 'Armures lourdes', 'Justice expéditive']
      },
      'SYNODE_OMBRES': {
        name: 'Le Synode des Ombres',
        description: 'Espions maniant rumeur et chantage',
        hierarchy: ['Maître-espion', 'Informateurs', 'Messagers'],
        location: 'Les Couloirs Souterrains',
        specialties: ['Réseaux secrets', 'Codes cryptés', 'Corruption']
      },
      'ENFANTS_CHAOS': {
        name: 'Les Enfants du Chaos',
        description: 'Anarchistes vouant un culte à la destruction',
        hierarchy: ['Héraut du Chaos', 'Fanatiques', 'Déserteurs'],
        location: 'La Forge des Ruines',
        specialties: ['Explosifs', 'Incendies', 'Invocations chaotiques']
      }
    };

    this.POWER_LEVELS = {
      'G': { name: 'Très faible', description: 'Débutants, civils sans expérience' },
      'F': { name: 'Faible', description: 'Apprentis combattants, petits voyous' },
      'E': { name: 'Moyen-faible', description: 'Soldats basiques avec entraînement rudimentaire' },
      'D': { name: 'Moyen', description: 'Combattants aguerris avec techniques' },
      'C': { name: 'Moyen-fort', description: 'Guerriers expérimentés, mercenaires qualifiés' },
      'B': { name: 'Fort', description: 'Spécialistes du combat, ninjas d\'élite' },
      'A': { name: 'Très fort', description: 'Maîtres du combat, experts, chefs de gang' }
    };

    this.FRICTION_LEVELS = {
      'G': { name: 'Aucune', description: 'Aucun obstacle, terrain simple' },
      'F': { name: 'Faible', description: 'Légère résistance, quelques embûches' },
      'E': { name: 'Modérée', description: 'Résistance correcte, adversaires réactifs' },
      'D': { name: 'Moyenne', description: 'Combat sérieux, ennemis nombreux' },
      'C': { name: 'Élevée', description: 'Ennemis organisés, terrain difficile' },
      'B': { name: 'Très élevée', description: 'Combats intenses, coordination ennemie' },
      'A': { name: 'Extrême', description: 'Conditions quasi mortelles, ennemis très puissants' }
    };

    this.VALID_LOCATIONS = [
      // Cité Fracturée et environs
      'Cité Fracturée', 'Vieille Ville', 'Quartier Noble', 'Quartier Marchand',
      'Bas-Fonds', 'Port Sanglant', 'Plaine des Condamnés',
      
      // Lieux des Ordres
      'Sanctuaire de l\'Abîme', 'Citadelle Fumante', 'Forteresse des Ombres',
      'Basilique de la Mémoire', 'Forteresse de la Justice', 'Couloirs Souterrains',
      'Forge des Ruines',
      
      // Terres sauvages
      'Terres Maudites', 'Forêt de la Mort', 'Montagnes de Fer',
      'Désert des Âmes', 'Marais Putrides', 'Falaises Sanglantes',
      
      // Auberges et refuges
      'Auberge du Voyageur Sanglant', 'Taverne de la Lame Brisée',
      'Refuge du Dernier Espoir', 'Campement des Exilés'
    ];

    this.KINGDOM_STARTING_SKILLS = {
      'AEGYRIA': [
        { name: 'Maniement Épée Lourde', type: 'Combat', powerLevel: 'F' },
        { name: 'Port d\'Armure', type: 'Défense', powerLevel: 'F' }
      ],
      'SOMBRENUIT': [
        { name: 'Discrétion', type: 'Furtivité', powerLevel: 'F' },
        { name: 'Maniement Dague', type: 'Combat', powerLevel: 'F' }
      ],
      'KHELOS': [
        { name: 'Tir à l\'Arc', type: 'Distance', powerLevel: 'F' },
        { name: 'Survie Désert', type: 'Survie', powerLevel: 'F' }
      ],
      'ABRANTIS': [
        { name: 'Navigation', type: 'Utilitaire', powerLevel: 'F' },
        { name: 'Combat Naval', type: 'Combat', powerLevel: 'F' }
      ],
      'VARHA': [
        { name: 'Maniement Hache', type: 'Combat', powerLevel: 'F' },
        { name: 'Résistance Froid', type: 'Survie', powerLevel: 'F' }
      ],
      'SYLVARIA': [
        { name: 'Tir Précis', type: 'Distance', powerLevel: 'F' },
        { name: 'Connaissance Nature', type: 'Magie', powerLevel: 'F' }
      ],
      'ECLYPSIA': [
        { name: 'Magie des Ombres', type: 'Magie', powerLevel: 'F' },
        { name: 'Vision Nocturne', type: 'Utilitaire', powerLevel: 'F' }
      ],
      'TERREDESOLEE': [
        { name: 'Survie Extrême', type: 'Survie', powerLevel: 'F' },
        { name: 'Réparation Arme', type: 'Utilitaire', powerLevel: 'F' }
      ],
      'DRAKTARR': [
        { name: 'Résistance Feu', type: 'Défense', powerLevel: 'F' },
        { name: 'Forge Basique', type: 'Artisanat', powerLevel: 'F' }
      ],
      'URVALA': [
        { name: 'Alchimie Basique', type: 'Magie', powerLevel: 'F' },
        { name: 'Résistance Poison', type: 'Défense', powerLevel: 'F' }
      ],
      'OMBREFIEL': [
        { name: 'Tactique Mercenaire', type: 'Combat', powerLevel: 'F' },
        { name: 'Évaluation Trésor', type: 'Utilitaire', powerLevel: 'F' }
      ],
      'KHALDAR': [
        { name: 'Survie Jungle', type: 'Survie', powerLevel: 'F' },
        { name: 'Détection Piège', type: 'Utilitaire', powerLevel: 'F' }
      ]
    };

    this.ORDER_STARTING_SKILLS = {
      'SEIGNEUR_DEMONIAQUE': [
        { name: 'Invocation Mineure', type: 'Magie Noire', powerLevel: 'F' }
      ],
      'FORGE_PROGRES': [
        { name: 'Ingénierie Basique', type: 'Technologie', powerLevel: 'F' }
      ],
      'LAME_POURPRE': [
        { name: 'Assassinat Silencieux', type: 'Furtivité', powerLevel: 'F' }
      ],
      'RELIQUAIRE': [
        { name: 'Lecture Anciens Textes', type: 'Magie Sacrée', powerLevel: 'F' }
      ],
      'LAMES_JUGEMENT': [
        { name: 'Bénédiction d\'Arme', type: 'Magie Sacrée', powerLevel: 'F' }
      ],
      'SYNODE_OMBRES': [
        { name: 'Collecte Information', type: 'Espionnage', powerLevel: 'F' }
      ],
      'ENFANTS_CHAOS': [
        { name: 'Fabrication Explosive', type: 'Destruction', powerLevel: 'F' }
      ]
    };

    this.TECHNIQUES = {
      'Coup Puissant': {
        type: 'Combat',
        powerLevel: 'D',
        description: 'Une attaque de base puissante.',
        requirements: { level: 3, strength: 12 }
      },
      'Guérison Légère': {
        type: 'Magie Sacrée',
        powerLevel: 'E',
        description: 'Soigne les blessures mineures.',
        requirements: { level: 2, intelligence: 10 }
      },
      'Tir Vif': {
        type: 'Distance',
        powerLevel: 'D',
        description: 'Un tir rapide mais peu précis.',
        requirements: { level: 3, agility: 12 }
      }
    };

    this.KINGDOM_RESPAWN_LOCATIONS = {
      'AEGYRIA': 'Forteresse Dorée d\'Aegyria',
      'SOMBRENUIT': 'Auberge de la Lune Noire',
      'KHELOS': 'Oasis des Voyageurs Éternels',
      'ABRANTIS': 'Taverne du Kraken Salé',
      'VARHA': 'Refuge de l\'Ours Blanc',
      'SYLVARIA': 'Clairière des Esprits Anciens',
      'ECLYPSIA': 'Sanctuaire de l\'Eclipse Éternelle',
      'TERREDESOLEE': 'Campement des Survivants',
      'DRAKTARR': 'Forge du Dragon Noir',
      'URVALA': 'Laboratoire des Âmes Perdues',
      'OMBREFIEL': 'Caserne des Épées Perdues',
      'KHALDAR': 'Port des Aventuriers'
    };
  }

  getRandomKingdom() {
    const kingdoms = Object.keys(this.KINGDOMS);
    return kingdoms[Math.floor(Math.random() * kingdoms.length)];
  }

  getRandomOrder() {
    const orders = Object.keys(this.ORDERS);
    return orders[Math.floor(Math.random() * orders.length)];
  }

  getKingdomInfo(kingdomKey) {
    return this.KINGDOMS[kingdomKey] || null;
  }

  getOrderInfo(orderKey) {
    return this.ORDERS[orderKey] || null;
  }
}