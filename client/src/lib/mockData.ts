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
  clientName: string;
  clientPhone: string;
  date: string;
  time: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  paymentStatus: 'paid' | 'pending';
  price: number;
}

// Empty initially as requested
export const SERVICES: Service[] = [
  { id: 's1', name: 'Corte de Cabelo', description: 'Corte completo com acabamento', price: 50, duration: 30, image: 'https://images.unsplash.com/photo-1560179707-f14e90ef3dab' },
  { id: 's2', name: 'Barba', description: 'Barba com toalha quente', price: 35, duration: 20, image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c' },
  { id: 's3', name: 'Corte + Barba', description: 'Combo completo', price: 80, duration: 50, image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1' }
];

export const PROFESSIONALS: Professional[] = [
  {
    id: 'p1',
    name: 'Carlos Silva',
    role: 'Barbeiro Master',
    rating: 5.0,
    reviews: 48,
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=60',
    specialties: ['Corte Clássico', 'Barba']
  },
  {
    id: 'p2',
    name: 'Ana Souza',
    role: 'Especialista',
    rating: 4.9,
    reviews: 32,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=60',
    specialties: ['Coloração', 'Corte Moderno']
  }
];

export const APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    serviceId: 's1',
    professionalId: 'p1',
    clientName: 'João Pereira',
    clientPhone: '(11) 99999-1111',
    date: new Date().toISOString(),
    time: '09:00',
    status: 'confirmed',
    paymentStatus: 'pending',
    price: 50
  },
  {
    id: 'a2',
    serviceId: 's3',
    professionalId: 'p2',
    clientName: 'Marcos Oliveira',
    clientPhone: '(21) 98888-2222',
    date: new Date().toISOString(),
    time: '10:00',
    status: 'confirmed',
    paymentStatus: 'paid',
    price: 80
  },
  {
    id: 'a3',
    serviceId: 's2',
    professionalId: 'p1',
    clientName: 'Lucas Santos',
    clientPhone: '(31) 97777-3333',
    date: new Date(Date.now() - 86400000).toISOString(),
    time: '14:30',
    status: 'completed',
    paymentStatus: 'paid',
    price: 35
  },
  {
    id: 'a4',
    serviceId: 's1',
    professionalId: 'p2',
    clientName: 'Pedro Costa',
    clientPhone: '(41) 96666-4444',
    date: new Date(Date.now() + 86400000).toISOString(),
    time: '11:00',
    status: 'pending',
    paymentStatus: 'pending',
    price: 50
  }
];

export const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30'
];

export interface Client {
  id: string;
  name: string;
  phone: string;
  totalVisits: number;
  lastVisit: string;
  totalSpent: number;
}

export const CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'João Pereira',
    phone: '(11) 99999-1111',
    totalVisits: 3,
    lastVisit: new Date().toISOString(),
    totalSpent: 150.00
  },
  {
    id: 'c2',
    name: 'Marcos Oliveira',
    phone: '(21) 98888-2222',
    totalVisits: 1,
    lastVisit: new Date().toISOString(),
    totalSpent: 80.00
  },
  {
    id: 'c3',
    name: 'Lucas Santos',
    phone: '(31) 97777-3333',
    totalVisits: 5,
    lastVisit: new Date(Date.now() - 86400000).toISOString(),
    totalSpent: 320.00
  },
  {
    id: 'c4',
    name: 'Pedro Costa',
    phone: '(41) 96666-4444',
    totalVisits: 2,
    lastVisit: new Date(Date.now() + 86400000).toISOString(),
    totalSpent: 100.00
  }
];
