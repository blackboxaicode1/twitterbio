// Credit management system
// This uses a simple in-memory storage with localStorage backup for demo purposes
// In production, this should be replaced with a proper database

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  type: "deduct" | "add" | "initial";
  reason: string;
  timestamp: number;
  balanceAfter: number;
}

export interface UserCredits {
  userId: string;
  balance: number;
  transactions: CreditTransaction[];
  createdAt: number;
  lastUpdated: number;
}

// Constants
export const INITIAL_CREDITS = 10;
export const CREDIT_COST_PER_GENERATION = 1;

// In-memory storage (will be lost on server restart)
// In production, use a database like PostgreSQL, MongoDB, or Redis
const creditsStore = new Map<string, UserCredits>();

/**
 * Get or create user credits
 */
export function getUserCredits(userId: string): UserCredits {
  let userCredits = creditsStore.get(userId);

  if (!userCredits) {
    // Create new user with initial credits
    const now = Date.now();
    const initialTransaction: CreditTransaction = {
      id: generateId(),
      userId,
      amount: INITIAL_CREDITS,
      type: "initial",
      reason: "Welcome bonus",
      timestamp: now,
      balanceAfter: INITIAL_CREDITS,
    };

    userCredits = {
      userId,
      balance: INITIAL_CREDITS,
      transactions: [initialTransaction],
      createdAt: now,
      lastUpdated: now,
    };

    creditsStore.set(userId, userCredits);
  }

  return userCredits;
}

/**
 * Check if user has enough credits
 */
export function hasEnoughCredits(userId: string, amount: number): boolean {
  const userCredits = getUserCredits(userId);
  return userCredits.balance >= amount;
}

/**
 * Deduct credits from user
 */
export function deductCredits(
  userId: string,
  amount: number,
  reason: string
): { success: boolean; balance: number; message: string } {
  const userCredits = getUserCredits(userId);

  if (userCredits.balance < amount) {
    return {
      success: false,
      balance: userCredits.balance,
      message: "Insufficient credits",
    };
  }

  const now = Date.now();
  const newBalance = userCredits.balance - amount;

  const transaction: CreditTransaction = {
    id: generateId(),
    userId,
    amount: -amount,
    type: "deduct",
    reason,
    timestamp: now,
    balanceAfter: newBalance,
  };

  userCredits.balance = newBalance;
  userCredits.transactions.push(transaction);
  userCredits.lastUpdated = now;

  creditsStore.set(userId, userCredits);

  return {
    success: true,
    balance: newBalance,
    message: "Credits deducted successfully",
  };
}

/**
 * Add credits to user
 */
export function addCredits(
  userId: string,
  amount: number,
  reason: string
): { success: boolean; balance: number; message: string } {
  const userCredits = getUserCredits(userId);
  const now = Date.now();
  const newBalance = userCredits.balance + amount;

  const transaction: CreditTransaction = {
    id: generateId(),
    userId,
    amount,
    type: "add",
    reason,
    timestamp: now,
    balanceAfter: newBalance,
  };

  userCredits.balance = newBalance;
  userCredits.transactions.push(transaction);
  userCredits.lastUpdated = now;

  creditsStore.set(userId, userCredits);

  return {
    success: true,
    balance: newBalance,
    message: "Credits added successfully",
  };
}

/**
 * Get user's credit balance
 */
export function getBalance(userId: string): number {
  const userCredits = getUserCredits(userId);
  return userCredits.balance;
}

/**
 * Get user's transaction history
 */
export function getTransactionHistory(
  userId: string,
  limit: number = 50
): CreditTransaction[] {
  const userCredits = getUserCredits(userId);
  return userCredits.transactions.slice(-limit).reverse();
}

/**
 * Generate a unique ID
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get all users (for admin purposes)
 */
export function getAllUsers(): UserCredits[] {
  return Array.from(creditsStore.values());
}

/**
 * Reset user credits (for testing purposes)
 */
export function resetUserCredits(userId: string): void {
  creditsStore.delete(userId);
}
