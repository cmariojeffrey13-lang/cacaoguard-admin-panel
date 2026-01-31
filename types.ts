export type DiseasePhase = 'Sana' | 'Fase 1' | 'Fase 2' | 'Fase 3' | 'Terminal';

export interface Worker {
  id: string;
  name: string;
  cedula: string;
  email: string;
  phone: string;
  address: string;
  role: 'Recolector' | 'Supervisor' | 'Administrador';
  status: 'Activo' | 'Inactivo';
  lastActive: string;
  avatar?: string;
}

export interface Detection {
  id: string;
  podId: string; // ID único de la mazorca para seguimiento
  imageUrl: string;
  phase: DiseasePhase;
  infectionPercentage: number;
  lot: string;
  workerId: string;
  workerName: string;
  date: string;
  location: {
    lat: number;
    lng: number;
  };
  notes?: string;
  treated: boolean;
}

export interface Treatment {
  id: string;
  phase: DiseasePhase;
  title: string;
  description: string;
  action: string;
  products: string[];
  frequency?: string;
}

export interface PodHistory {
  podId: string;
  lot: string;
  detections: Detection[];
}
