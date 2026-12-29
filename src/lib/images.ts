import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

/** Address of the image in its original size, converted like the other images. */
export async function fullSizeUrl(src: ImageMetadata): Promise<string> {
  return (await getImage({ src, width: src.width })).src;
}
