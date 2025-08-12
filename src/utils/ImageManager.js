import axios from 'axios';
import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Helper to get __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ImageManager {
  constructor() {
    // Using absolute paths for reliability
    this.assetsPath = path.resolve(__dirname, '../../../assets/images');
    this.tempPath = path.resolve(__dirname, '../../../temp');

    this.stockImages = {
      mainMenu: 'https://images.pexels.com/photos/1666816/pexels-photo-1666816.jpeg',
    };
  }

  async initialize() {
    try {
      await fs.mkdir(this.assetsPath, { recursive: true });
      await fs.mkdir(this.tempPath, { recursive: true });

      // Create placeholder assets if they don't exist
      await this.createPlaceholderAssets();
      
      console.log('🖼️ Image Manager initialized');
    } catch (error) {
      console.error('❌ Image Manager initialization failed:', error);
    }
  }

  async createPlaceholderAssets() {
    const maleBasePath = path.join(this.assetsPath, 'character/base/male.png');
    const femaleBasePath = path.join(this.assetsPath, 'character/base/female.png');
    const armorPath = path.join(this.assetsPath, 'character/equipment/armor/leather_chest.png');

    // Create simple placeholder images if they don't exist
    if (!await this.fileExists(maleBasePath)) {
      await sharp({ create: { width: 400, height: 600, channels: 4, background: { r: 100, g: 100, b: 150, alpha: 1 } } })
        .png().toFile(maleBasePath);
    }
    if (!await this.fileExists(femaleBasePath)) {
        await sharp({ create: { width: 400, height: 600, channels: 4, background: { r: 150, g: 100, b: 100, alpha: 1 } } })
          .png().toFile(femaleBasePath);
    }
    if (!await this.fileExists(armorPath)) {
        await sharp({ create: { width: 200, height: 250, channels: 4, background: { r: 139, g: 69, b: 19, alpha: 0.7 } } })
          .png().toFile(armorPath);
    }
  }

  async fileExists(filePath) {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  async getMainMenuImage() {
    try {
      const backgroundPath = await this.downloadImage(this.stockImages.mainMenu, 'background');
      if (!backgroundPath) throw new Error('Could not download background image.');

      const width = 800;
      const height = 600;

      // SVG for the text overlay
      const svgText = `
        <svg width="${width}" height="${height}">
          <style>
            .title { fill: #ff0000; font-size: 70px; font-family: Arial, sans-serif; font-weight: bold; text-anchor: middle; }
            .subtitle { fill: #ffffff; font-size: 50px; font-family: Arial, sans-serif; font-weight: bold; text-anchor: middle; }
            .tagline { fill: #cccccc; font-size: 24px; font-family: Arial, sans-serif; text-anchor: middle; }
          </style>
          <rect x="0" y="0" width="${width}" height="${height}" fill="rgba(0,0,0,0.6)" />
          <text x="50%" y="45%" class="title" stroke="black" stroke-width="2">FRICTION</text>
          <text x="50%" y="55%" class="subtitle" stroke="black" stroke-width="2">ULTIMATE</text>
          <text x="50%" y="70%" class="tagline">Où chaque action peut être la dernière...</text>
        </svg>
      `;

      const outputPath = path.join(this.tempPath, 'main_menu.png');

      await sharp(backgroundPath)
        .resize(width, height)
        .composite([{ input: Buffer.from(svgText), top: 0, left: 0 }])
        .toFile(outputPath);

      return { path: outputPath, toMessageMedia: true }; // Return object for whatsapp-web.js MessageMedia
    } catch (error) {
      console.error('❌ Error creating main menu image with sharp:', error);
      return null;
    }
  }

  async getCharacterImage(character) {
    try {
        const baseImagePath = path.join(this.assetsPath, `character/base/${character.gender}.png`);
        if (!await this.fileExists(baseImagePath)) {
            throw new Error(`Base image not found for gender: ${character.gender}`);
        }

        let image = sharp(baseImagePath);
        const compositeLayers = [];

        // --- Logic for layering equipment ---
        const equipment = character.equipment ? JSON.parse(character.equipment) : [];
        for (const item of equipment) {
            // Assuming item is an object like { type: 'armor', name: 'leather_chest' }
            const itemPath = path.join(this.assetsPath, `character/equipment/${item.type}/${item.name}.png`);
            if (await this.fileExists(itemPath)) {
                compositeLayers.push({ input: itemPath });
            }
        }

        // Example: add a placeholder armor if character has it
        if (equipment.find(e => e.name === 'leather_chest')) {
            const armorPath = path.join(this.assetsPath, 'character/equipment/armor/leather_chest.png');
            if(await this.fileExists(armorPath)) {
                compositeLayers.push({ input: armorPath, top: 150, left: 100 });
            }
        }

        // Composite the equipment layers
        if (compositeLayers.length > 0) {
            image = image.composite(compositeLayers);
        }

        const finalCharacterImagePath = path.join(this.tempPath, `character_img_${character.id}.png`);
        await image.toFile(finalCharacterImagePath);

        // Now, add the info overlay to the composed character image
        const width = 400;
        const height = 700;
        const infoHeight = 100;

        const healthPercentage = (character.health_current / character.health_max) * 100;
        const energyPercentage = (character.energy_current / character.energy_max) * 100;

        const svgInfo = `
            <svg width="${width}" height="${height}">
                <rect x="0" y="${height - infoHeight}" width="${width}" height="${infoHeight}" fill="rgba(0,0,0,0.8)" />
                <text x="15" y="${height - 70}" font-family="Arial" font-size="20" font-weight="bold" fill="white">${character.name}</text>
                <text x="15" y="${height - 50}" font-family="Arial" font-size="14" fill="#cccccc">${character.kingdom} - ${character.order_name}</text>

                <!-- Health Bar -->
                <text x="15" y="${height - 25}" font-family="Arial" font-size="12" fill="white">Vie:</text>
                <rect x="50" y="${height - 35}" width="150" height="12" fill="#333" />
                <rect x="50" y="${height - 35}" width="${1.5 * healthPercentage}" height="12" fill="#ff0000" />

                <!-- Energy Bar -->
                <text x="220" y="${height - 25}" font-family="Arial" font-size="12" fill="white">Énergie:</text>
                <rect x="270" y="${height - 35}" width="100" height="12" fill="#333" />
                <rect x="270" y="${height - 35}" width="${energyPercentage}" height="12" fill="#00ff00" />
            </svg>
        `;

        const outputPath = path.join(this.tempPath, `character_sheet_${character.id}.png`);

        await sharp(finalCharacterImagePath)
            .resize(width, height - infoHeight) // Make space for info box
            .extend({
                bottom: infoHeight,
                background: { r: 0, g: 0, b: 0, alpha: 1 }
            })
            .composite([{ input: Buffer.from(svgInfo) }])
            .toFile(outputPath);

        return { path: outputPath, toMessageMedia: true };
    } catch (error) {
        console.error('❌ Error creating character image with sharp:', error);
        return null;
    }
  }

  async getCharacterCreationImages() {
    // This function can be adapted to return paths to local base models
    return {
        male: path.join(this.assetsPath, 'character/base/male.png'),
        female: path.join(this.assetsPath, 'character/base/female.png')
    };
  }

  async downloadImage(url, prefix = 'download') {
    try {
      const response = await axios({
        method: 'GET',
        url: url,
        responseType: 'arraybuffer',
        timeout: 10000
      });

      const fileName = `${prefix}_${Date.now()}.png`;
      const filePath = path.join(this.tempPath, fileName);
      await fs.writeFile(filePath, response.data);
      return filePath;
    } catch (error) {
      console.error(`❌ Image download error from ${url}:`, error.message);
      return null;
    }
  }
}