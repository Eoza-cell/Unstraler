import axios from 'axios';
import sharp from 'sharp';
import { createCanvas, loadImage, registerFont } from 'canvas';
import { promises as fs } from 'fs';
import path from 'path';

export class ImageManager {
  constructor() {
    this.imagesPath = process.env.IMAGES_PATH || './images';
    this.tempPath = process.env.TEMP_PATH || './temp';
    
    // URLs d'images de stock pour fantasy
    this.stockImages = {
      mainMenu: 'https://images.pexels.com/photos/1666816/pexels-photo-1666816.jpeg',
      maleFighter: 'https://images.pexels.com/photos/6530450/pexels-photo-6530450.jpeg',
      femaleFighter: 'https://images.pexels.com/photos/7974663/pexels-photo-7974663.jpeg',
      fantasy1: 'https://images.pexels.com/photos/4577839/pexels-photo-4577839.jpeg',
      fantasy2: 'https://images.pexels.com/photos/7974655/pexels-photo-7974655.jpeg',
      fantasy3: 'https://images.pexels.com/photos/6530448/pexels-photo-6530448.jpeg'
    };
  }

  async initialize() {
    try {
      // Créer les dossiers nécessaires
      await fs.mkdir(this.imagesPath, { recursive: true });
      await fs.mkdir(this.tempPath, { recursive: true });
      
      console.log('🖼️ Image Manager initialized');
    } catch (error) {
      console.error('❌ Image Manager initialization failed:', error);
    }
  }

  async getMainMenuImage() {
    try {
      // Créer une image de menu avec texte "FRICTION ULTIMATE"
      const canvas = createCanvas(800, 600);
      const ctx = canvas.getContext('2d');

      // Charger image de fond fantasy
      const backgroundImage = await this.downloadImage(this.stockImages.mainMenu);
      if (backgroundImage) {
        const bgImg = await loadImage(backgroundImage);
        ctx.drawImage(bgImg, 0, 0, 800, 600);
      } else {
        // Fond dégradé sombre si pas d'image
        const gradient = ctx.createLinearGradient(0, 0, 0, 600);
        gradient.addColorStop(0, '#1a0000');
        gradient.addColorStop(1, '#000000');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 800, 600);
      }

      // Overlay sombre pour lisibilité
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(0, 0, 800, 600);

      // Titre principal
      ctx.font = 'bold 60px Arial';
      ctx.fillStyle = '#ff0000';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.textAlign = 'center';
      
      const title = 'FRICTION';
      ctx.strokeText(title, 400, 250);
      ctx.fillText(title, 400, 250);

      ctx.font = 'bold 40px Arial';
      ctx.fillStyle = '#ffffff';
      const subtitle = 'ULTIMATE';
      ctx.strokeText(subtitle, 400, 320);
      ctx.fillText(subtitle, 400, 320);

      // Sous-titre atmosphérique
      ctx.font = '20px Arial';
      ctx.fillStyle = '#cccccc';
      const tagline = 'Où chaque action peut être la dernière...';
      ctx.fillText(tagline, 400, 400);

      // Bordure décorative
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 5;
      ctx.strokeRect(50, 50, 700, 500);

      // Sauvegarder l'image
      const buffer = canvas.toBuffer('image/png');
      const imagePath = path.join(this.tempPath, 'main_menu.png');
      await fs.writeFile(imagePath, buffer);

      return imagePath;
    } catch (error) {
      console.error('❌ Error creating main menu image:', error);
      return null;
    }
  }

  async getCharacterCreationImages() {
    try {
      const maleImage = await this.downloadImage(this.stockImages.maleFighter);
      const femaleImage = await this.downloadImage(this.stockImages.femaleFighter);

      return {
        male: maleImage,
        female: femaleImage
      };
    } catch (error) {
      console.error('❌ Error getting character creation images:', error);
      return { male: null, female: null };
    }
  }

  async getCharacterImage(character) {
    try {
      // Choisir l'image de base selon le genre
      const baseImageUrl = character.gender === 'masculin' ? 
        this.stockImages.maleFighter : 
        this.stockImages.femaleFighter;

      const baseImagePath = await this.downloadImage(baseImageUrl);
      if (!baseImagePath) return null;

      // Créer une image personnalisée avec les infos du personnage
      const canvas = createCanvas(500, 600);
      const ctx = canvas.getContext('2d');

      // Charger et dessiner l'image de base
      const baseImg = await loadImage(baseImagePath);
      ctx.drawImage(baseImg, 0, 0, 500, 400);

      // Overlay pour les informations
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(0, 400, 500, 200);

      // Informations du personnage
      ctx.font = 'bold 24px Arial';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      
      ctx.fillText(`${character.name}`, 20, 440);
      
      ctx.font = '16px Arial';
      ctx.fillStyle = '#cccccc';
      ctx.fillText(`${character.kingdom} - ${character.order_name}`, 20, 465);
      
      // Barres de vie et énergie
      ctx.fillText('Vie:', 20, 490);
      this.drawBar(ctx, 60, 475, character.health_current, character.health_max, '#ff0000');
      
      ctx.fillText('Énergie:', 20, 515);
      this.drawBar(ctx, 60, 500, character.energy_current, character.energy_max, '#00ff00');

      // Description physique si disponible
      if (character.appearance_description) {
        ctx.font = '12px Arial';
        ctx.fillStyle = '#aaaaaa';
        const desc = character.appearance_description.substring(0, 60) + '...';
        ctx.fillText(desc, 20, 540);
      }

      // Sauvegarder l'image
      const buffer = canvas.toBuffer('image/png');
      const imagePath = path.join(this.tempPath, `character_${character.id}.png`);
      await fs.writeFile(imagePath, buffer);

      return imagePath;
    } catch (error) {
      console.error('❌ Error creating character image:', error);
      return null;
    }
  }

  drawBar(ctx, x, y, current, max, color) {
    const barWidth = 200;
    const barHeight = 12;
    const percentage = current / max;

    // Fond de la barre
    ctx.fillStyle = '#333333';
    ctx.fillRect(x, y, barWidth, barHeight);

    // Barre de progression
    ctx.fillStyle = color;
    ctx.fillRect(x, y, barWidth * percentage, barHeight);

    // Bordure
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, barWidth, barHeight);

    // Pourcentage
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(percentage * 100)}%`, x + barWidth / 2, y + barHeight - 2);
  }

  async downloadImage(url) {
    try {
      const response = await axios({
        method: 'GET',
        url: url,
        responseType: 'stream',
        timeout: 10000
      });

      const fileName = `stock_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
      const filePath = path.join(this.tempPath, fileName);
      const writer = require('fs').createWriteStream(filePath);

      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', () => resolve(filePath));
        writer.on('error', reject);
      });
    } catch (error) {
      console.error('❌ Image download error:', error);
      return null;
    }
  }

  async getFantasyLocationImage(locationName) {
    try {
      // Sélectionner une image aléatoire selon la localisation
      const fantasyImages = [
        this.stockImages.fantasy1,
        this.stockImages.fantasy2,
        this.stockImages.fantasy3
      ];

      const randomImage = fantasyImages[Math.floor(Math.random() * fantasyImages.length)];
      const imagePath = await this.downloadImage(randomImage);

      if (imagePath) {
        // Ajouter le nom de la localisation sur l'image
        const canvas = createCanvas(600, 400);
        const ctx = canvas.getContext('2d');

        const img = await loadImage(imagePath);
        ctx.drawImage(img, 0, 0, 600, 400);

        // Overlay pour le texte
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 320, 600, 80);

        // Nom de la localisation
        ctx.font = 'bold 28px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(locationName, 300, 370);

        const buffer = canvas.toBuffer('image/png');
        const outputPath = path.join(this.tempPath, `location_${Date.now()}.png`);
        await fs.writeFile(outputPath, buffer);

        return outputPath;
      }

      return null;
    } catch (error) {
      console.error('❌ Error creating location image:', error);
      return null;
    }
  }

  // Nettoyer les fichiers temporaires
  async cleanupTempFiles() {
    try {
      const files = await fs.readdir(this.tempPath);
      const now = Date.now();

      for (const file of files) {
        const filePath = path.join(this.tempPath, file);
        const stats = await fs.stat(filePath);
        
        // Supprimer les fichiers de plus de 1 heure
        if (now - stats.mtime.getTime() > 3600000) {
          await fs.unlink(filePath);
        }
      }
    } catch (error) {
      console.error('❌ Cleanup error:', error);
    }
  }
}