import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

/**
 * A light copy of an image for use off the site: social previews, structured data and the feeds,
 * which the newsletter turns into emails. The sources are lossless PNG, far too heavy to hand out
 * as they are, and JPEG shows in every network and mail client (Outlook on Windows has no WebP).
 */
export async function shareableImage(src: ImageMetadata) {
  const { src: url, attributes } = await getImage({ src, width: 1200, format: 'jpg', quality: 85 });
  return { src: url, width: Number(attributes.width), height: Number(attributes.height) };
}
