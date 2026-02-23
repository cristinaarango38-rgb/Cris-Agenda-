
export enum Priority {
  LOW = 'Baja',
  MEDIUM = 'Media',
  HIGH = 'Alta'
}

export type SyncStatus = 'synced' | 'pending' | 'error' | 'none';

export interface Project {
  id: string;
  name: string;
  color: string;
  parent?: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  category: string; // Soporta jerarquía con '/' ejemplo: 'Trabajo / Marketing'
  priority: Priority;
  createdAt: number;
  reminder?: number;
  syncStatus?: SyncStatus;
  externalId?: string;
  lastSynced?: number;
}

export interface SmartTaskAnalysis {
  category: string;
  priority: Priority;
  reminder?: number;
}
