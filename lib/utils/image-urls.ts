/**
 * Valid image URLs for testing and development
 * These are real, publicly accessible image URLs that Gameshift can validate
 */

export const SAMPLE_IMAGE_URLS = {
  // Unsplash images (reliable, publicly accessible)
  gameItem1: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&h=300&fit=crop',
  gameItem2: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=300&h=300&fit=crop',
  gameItem3: 'https://images.unsplash.com/photo-1606166186600-53b53a5c59b4?w=300&h=300&fit=crop',
  
  // Alternative: Use a direct image from a CDN
  placeholder: 'https://picsum.photos/300/300',
  
  // Or use a base64 encoded small image as fallback
  // (Note: Gameshift might not accept data URLs, but included for reference)
};

/**
 * Get a valid image URL for testing
 * @param index Optional index to get different images
 */
export function getValidImageUrl(index: number = 0): string {
  const urls = Object.values(SAMPLE_IMAGE_URLS);
  return urls[index % urls.length];
}

