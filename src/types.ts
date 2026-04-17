/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'Food' | 'Fuel' | 'Transport' | 'Other';

export interface UserProfile {
  uid: string;
  name: string;
  phone: string;
  createdAt: number;
  isTrusted?: boolean;
}

export interface PriceSubmission {
  id: string;
  productId: string; // Used for aggregation if needed
  productName: string;
  price: number;
  unit: string;
  location: string;
  category: Category;
  comment?: string;
  userId: string;
  userName: string;
  createdAt: number;
}

export interface AppState {
  user: UserProfile | null;
  loading: boolean;
}
