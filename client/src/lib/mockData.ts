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

export const SERVICES: Service[] = [
  {
    id: '1',
    name: 'Corte Degradê',
    description: 'Corte moderno com acabamento navalhado e toalha quente.',
    price: 45.00,
    duration: 45,
    image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: '2',
    name: 'Barba Terapia',
    description: 'Modelagem de barba com hidratação profunda e óleos essenciais.',
    price: 35.00,
    duration: 30,
    image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: '3',
    name: 'Combo Completo',
    description: 'Corte de cabelo + Barba + Sobrancelha + Hidratação.',
    price: 80.00,
    duration: 90,
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: '4',
    name: 'Acabamento/Pezinho',
    description: 'Manutenção do contorno do cabelo e barba.',
    price: 20.00,
    duration: 15,
    image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=500&auto=format&fit=crop&q=60'
  }
];

export const PROFESSIONALS: Professional[] = [
  {
    id: 'p1',
    name: 'Carlos Silva',
    role: 'Master Barber',
    rating: 4.9,
    reviews: 128,
    avatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=150&auto=format&fit=crop&q=60',
    specialties: ['Degradê', 'Barba', 'Pigmentação']
  },
  {
    id: 'p2',
    name: 'André Souza',
    role: 'Barber',
    rating: 4.7,
    reviews: 84,
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=60',
    specialties: ['Corte Clássico', 'Infantil']
  },
  {
    id: 'p3',
    name: 'Mariana Costa',
    role: 'Hair Stylist',
    rating: 5.0,
    reviews: 56,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=60',
    specialties: ['Colorimetria', 'Cortes Modernos']
  }
];

export const APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    serviceId: '1',
    professionalId: 'p1',
    date: '2025-05-20',
    time: '14:00',
    status: 'confirmed',
    price: 45.00
  },
  {
    id: 'a2',
    serviceId: '2',
    professionalId: 'p2',
    date: '2025-05-15',
    time: '10:00',
    status: 'completed',
    price: 35.00
  }
];

export const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30'
];
