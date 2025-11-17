// Mock user data for demonstration
// In production, this would come from your database

export interface User {
  id: string;
  gameshiftReferenceId: string;
}

// Mock users - in production, get from database
// IMPORTANT: Replace 'your-actual-reference-id' with a real Gameshift user referenceId
// You can create one by calling POST /api/users/create
export const mockUsers: Record<string, User> = {
  'user-1': {
    id: 'user-1',
    gameshiftReferenceId: 'owais_external', // Replace with real Gameshift referenceId
  },
};

// Helper to update user's Gameshift referenceId
export function updateUserGameshiftReferenceId(
  authId: string,
  gameshiftReferenceId: string
): void {
  if (mockUsers[authId]) {
    mockUsers[authId].gameshiftReferenceId = gameshiftReferenceId;
  } else {
    mockUsers[authId] = {
      id: authId,
      gameshiftReferenceId,
    };
  }
}

export function getUserByAuthId(authId: string): User | undefined {
  return mockUsers[authId];
}

export function getUserGameshiftReferenceId(authId: string): string | null {
  const user = getUserByAuthId(authId);
  return user?.gameshiftReferenceId || null;
}

