/* Source photos are licensed Pexels downloads; see photography-sources.json.
 * Usage: node scripts/blog-art/prepare-photography.cjs /absolute/source-directory
 * Only resize and crop; no overlays, artificial card faces or colour filters.
 */
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const sources = require('./photography-sources.json');
const input = process.argv[2];
if (!input) throw new Error('Pass the directory containing the downloaded slug.jpg files.');
(async () => {
  for (const item of sources) {
    const source = path.join(input, `${item.slug}.jpg`);
    for (const [suffix, width, height] of [['photo', 1672, 941], ['photo-hero', 1200, 1440]]) {
      await sharp(source).rotate().resize(width, height, {
        fit: 'cover', position: item[suffix === 'photo' ? 'coverPosition' : 'heroPosition'] || 'centre',
      }).webp({quality: 84, effort: 6}).toFile(`public/images/blog/${item.slug}-${suffix}.webp`);
    }
  }
})();
