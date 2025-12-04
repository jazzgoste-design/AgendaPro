export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
  image?: string;
}

export interface Professional {
  id: string;
  name: string;
  role: string;
  rating: number;
  reviews: number;
  avatar: string;
  specialties: string[];
}

export interface Appointment {
  id: string;
  serviceId: string;
  professionalId: string;
  date: string;
  time: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  price: number;
}

// Empty initially as requested
export const SERVICES: Service[] = [];

export const PROFESSIONALS: Professional[] = [
  {
    id: 'p1',
    name: 'Profissional 1',
    role: 'Especialista',
    rating: 5.0,
    reviews: 12,
    avatar: 'https://github.com/shadcn.png',
    specialties: ['Geral']
  },
  {
    id: 'p2',
    name: 'Profissional 2',
    role: 'Assistente',
    rating: 4.8,
    reviews: 5,
    avatar: 'https://github.com/shadcn.png',
    specialties: ['Atendimento']
  }
];

export const APPOINTMENTS: Appointment[] = [];

export const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30'
];
