import React, { createContext, useContext, useState, useEffect } from 'react';
import { Service, SERVICES as MOCK_SERVICES } from '@/lib/mockData';

interface ServiceContextType {
  services: Service[];
  addService: (service: Service) => void;
  removeService: (id: string) => void;
}

const ServiceContext = createContext<ServiceContextType | undefined>(undefined);

export function ServiceProvider({ children }: { children: React.ReactNode }) {
  // Initialize with empty array as requested by user ("não tenha nada")
  // But we can check localStorage to see if we saved any
  const [services, setServices] = useState<Service[]>(() => {
    const saved = localStorage.getItem('agendapro-services');
    return saved ? JSON.parse(saved) : []; 
  });

  useEffect(() => {
    localStorage.setItem('agendapro-services', JSON.stringify(services));
  }, [services]);

  const addService = (service: Service) => {
    setServices([...services, service]);
  };

  const removeService = (id: string) => {
    setServices(services.filter(s => s.id !== id));
  };

  return (
    <ServiceContext.Provider value={{ services, addService, removeService }}>
      {children}
    </ServiceContext.Provider>
  );
}

export function useServices() {
  const context = useContext(ServiceContext);
  if (context === undefined) {
    throw new Error('useServices must be used within a ServiceProvider');
  }
  return context;
}
