export type ItemType = 'lost' | 'found';

export type ItemStatus = 'open' | 'returned';

export type ItemCategory =
  | 'Electronics'
  | 'ID & Cards'
  | 'Keys'
  | 'Bottles & Bags'
  | 'Books'
  | 'Accessories';

export type ContactPreference = 'in-app' | 'masked-contact';

export interface LostFoundItem {
  id: string;
  type: ItemType;
  status: ItemStatus;
  title: string;
  category: ItemCategory;
  location: string;
  spotDetail?: string;
  occurredAt: string; // ISO date-time string of when lost/found
  createdAt: number; // epoch ms when posted
  description: string;
  photoDataUrl?: string; // base64 or generated local asset path
  verificationQuestion?: string; // required/optional anti-scam question for Found items
  posterName: string;
  posterDepartment: string;
  contactPreference: ContactPreference;
  maskedContact?: string; // e.g., r***@campus.edu or CS23B0**
  isOwnPost: boolean;
  returnedAt?: number;
}

export type ClaimKind = 'claim' | 'found-report';

export type ClaimStatus = 'pending' | 'accepted' | 'dismissed';

export interface ClaimRecord {
  id: string;
  itemId: string;
  itemTitle: string;
  itemType: ItemType;
  kind: ClaimKind;
  senderName: string;
  senderContact: string;
  messageOrAnswer: string;
  createdAt: number;
  status: ClaimStatus;
  isOwnSubmission: boolean;
}

export type ThemeMode = 'light' | 'dark';

export interface UserPreferences {
  theme: ThemeMode;
  hideReturned: boolean;
  defaultName: string;
  defaultDepartment: string;
}

export type AppTab = 'feed' | 'post' | 'activity';

export type SortOrder = 'newest' | 'oldest';

export const CATEGORIES: ItemCategory[] = [
  'Electronics',
  'ID & Cards',
  'Keys',
  'Bottles & Bags',
  'Books',
  'Accessories',
];

export const CAMPUS_LOCATIONS: string[] = [
  'Library',
  'Canteen',
  'Main Block',
  'Bus Bay',
  'Auditorium',
  'Parking Lot',
  'Science Block',
  'Sports Complex',
  'Hostel Walkway',
  'Security Gate 1',
];

export const DEPARTMENTS: string[] = [
  'CSE',
  'ECE',
  'Mech',
  'Civil',
  'Biotech',
  'Math',
  'Chem',
  'Physics',
  'Design',
  'Management',
];
