import { ItemDetails } from '@/lib/services/gameshift.service';

export interface Item {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  collectionId: string;
  attributes: Array<{
    traitType: string;
    value: string;
  }>;
  price: {
    USDC: string;
    USD: string;
  };
}

// Mock items for demonstration
export const mockItems: Item[] = [
  {
    id: 'item-1',
    name: 'Epic Sword',
    description: 'A legendary sword with fire enchantment',
    imageUrl: 'https://via.placeholder.com/300x300?text=Epic+Sword',
    collectionId: 'collection-1',
    attributes: [
      { traitType: 'Rarity', value: 'Legendary' },
      { traitType: 'Power', value: '100' },
      { traitType: 'Element', value: 'Fire' },
    ],
    price: {
      USDC: '10',
      USD: '10',
    },
  },
  {
    id: 'item-2',
    name: 'Magic Shield',
    description: 'A powerful shield that blocks all attacks',
    imageUrl: 'https://via.placeholder.com/300x300?text=Magic+Shield',
    collectionId: 'collection-1',
    attributes: [
      { traitType: 'Rarity', value: 'Rare' },
      { traitType: 'Defense', value: '85' },
      { traitType: 'Element', value: 'Ice' },
    ],
    price: {
      USDC: '5',
      USD: '5',
    },
  },
];

export function getItemById(id: string): Item | undefined {
  return mockItems.find(item => item.id === id);
}

export function getItemDetails(item: Item): ItemDetails {
  return {
    name: item.name,
    description: item.description,
    imageUrl: item.imageUrl,
    collectionId: item.collectionId,
    attributes: item.attributes,
  };
}

