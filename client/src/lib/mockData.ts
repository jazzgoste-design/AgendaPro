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
export const SERVICES: Service[] = [];

export const PROFESSIONALS: Professional[] = [
  {
    id: 'p1',
    name: 'Carlos Silva',
    role: 'Profissional',
    rating: 5.0,
    reviews: 0,
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=60',
    specialties: []
  }
];

// Empty appointments initially
export const APPOINTMENTS: Appointment[] = [];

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
