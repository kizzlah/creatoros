// ... imports
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, Brand, Deal, Project, Template, BrandStatus, DealStatus, ProductionStage, DeliverableType } from './types';

// Initial Mock Data
const INITIAL_STATE: AppState = {
  brands: [
    { 
        id: 'b1', 
        name: 'GlowCosmetics', 
        industry: 'Beauty', 
        email: 'pr@glow.com', 
        website: 'glow.com', 
        status: BrandStatus.ACTIVE,
        pointOfContact: {
            name: 'Sarah Mitchell',
            role: 'PR Director',
            email: 'sarah@glow.com'
        }
    },
    { 
        id: 'b2', 
        name: 'TechNova', 
        industry: 'Tech', 
        email: 'partners@technova.io', 
        website: 'technova.io', 
        status: BrandStatus.PROSPECT,
        pointOfContact: {
            name: 'James Wu',
            role: 'Partnerships Lead',
            email: 'james.wu@technova.io'
        }
    },
    { 
        id: 'b3', 
        name: 'FitLife', 
        industry: 'Fitness', 
        email: 'hello@fitlife.co', 
        website: 'fitlife.co', 
        status: BrandStatus.WARM_LEAD 
    },
  ],
  deals: [
    { id: 'd1', brandId: 'b1', status: DealStatus.SIGNED, rate: 500, currency: 'USD', deliverables: [DeliverableType.TIKTOK, DeliverableType.REEL], followUpDate: '2023-11-15', createdAt: '2023-10-01' },
    { id: 'd2', brandId: 'b2', status: DealStatus.CONTACTED, rate: 1200, currency: 'USD', deliverables: [DeliverableType.RAW_FOOTAGE], followUpDate: '2023-11-20', createdAt: '2023-10-25' },
    { id: 'd3', brandId: 'b3', status: DealStatus.NEGOTIATING, rate: 350, currency: 'USD', deliverables: [DeliverableType.TIKTOK], followUpDate: '2023-11-18', createdAt: '2023-10-28' },
  ],
  projects: [
    { id: 'p1', dealId: 'd1', stage: ProductionStage.FILMING, hookAndScript: 'Hook: Stop using soap! Use this cleanser instead.', postDate: '2023-11-30', updatedAt: '2023-11-01' }
  ],
  templates: [
    { id: 't1', name: 'Initial Pitch', subject: 'UGC Creator for {Brand Name}', body: 'Hi {Name},\n\nI love {Brand Name} and have an idea for a TikTok...', tags: ['Pitch', 'Cold'] },
    { id: 't2', name: 'Follow Up #1', subject: 'Re: UGC Creator for {Brand Name}', body: 'Hi {Name},\n\nJust bumping this to the top of your inbox...', tags: ['Follow-up'] }
  ]
};

interface AppContextType extends AppState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  // ... existing methods
  addBrand: (brand: Omit<Brand, 'id'>) => void;
  updateBrand: (id: string, updates: Partial<Brand>) => void;
  deleteBrand: (id: string) => void;
  addDeal: (deal: Omit<Deal, 'id' | 'createdAt'>) => void;
  updateDeal: (id: string, updates: Partial<Deal>) => void;
  deleteDeal: (id: string) => void;
  addProject: (project: Omit<Project, 'id' | 'updatedAt'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  addTemplate: (template: Omit<Template, 'id'>) => void;
  updateTemplate: (id: string, updates: Partial<Template>) => void;
  deleteTemplate: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper for ID generation
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // Theme State
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        if (typeof window !== 'undefined') {
            const savedTheme = localStorage.getItem('creator-os-theme');
            if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('creator-os-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('creator-os-state');
      return saved ? JSON.parse(saved) : INITIAL_STATE;
    } catch (e) {
      console.error("Failed to load state from localStorage", e);
      return INITIAL_STATE;
    }
  });

  // ... existing useEffect for state persistence
  useEffect(() => {
    try {
      localStorage.setItem('creator-os-state', JSON.stringify(state));
    } catch (e) {
      console.error("Failed to save state to localStorage", e);
    }
  }, [state]);

  // ... existing methods (addBrand, etc.)
  const addBrand = (brand: Omit<Brand, 'id'>) => {
    const newBrand: Brand = { ...brand, id: generateId() };
    setState(prev => ({ ...prev, brands: [...prev.brands, newBrand] }));
  };

  const updateBrand = (id: string, updates: Partial<Brand>) => {
    setState(prev => ({
      ...prev,
      brands: prev.brands.map(b => b.id === id ? { ...b, ...updates } : b)
    }));
  };

  const deleteBrand = (id: string) => {
    setState(prev => ({
        ...prev,
        brands: prev.brands.filter(b => b.id !== id),
    }));
  };

  const addDeal = (deal: Omit<Deal, 'id' | 'createdAt'>) => {
    const newDeal: Deal = { ...deal, id: generateId(), createdAt: new Date().toISOString() };
    setState(prev => ({ ...prev, deals: [...prev.deals, newDeal] }));
  };

  const updateDeal = (id: string, updates: Partial<Deal>) => {
    setState(prev => {
      const oldDeal = prev.deals.find(d => d.id === id);
      const newDeals = prev.deals.map(d => d.id === id ? { ...d, ...updates } : d);
      
      // AUTOMATION: If status changed to SIGNED, create a project
      if (oldDeal && oldDeal.status !== DealStatus.SIGNED && updates.status === DealStatus.SIGNED) {
        const newProject: Project = {
          id: generateId(),
          dealId: id,
          stage: ProductionStage.SCRIPTING,
          hookAndScript: '',
          updatedAt: new Date().toISOString()
        };
        return {
          ...prev,
          deals: newDeals,
          projects: [...prev.projects, newProject]
        };
      }

      return { ...prev, deals: newDeals };
    });
  };

  const deleteDeal = (id: string) => {
    setState(prev => ({ ...prev, deals: prev.deals.filter(d => d.id !== id) }));
  };

  const addProject = (project: Omit<Project, 'id' | 'updatedAt'>) => {
    const newProject: Project = { ...project, id: generateId(), updatedAt: new Date().toISOString() };
    setState(prev => ({ ...prev, projects: [...prev.projects, newProject] }));
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p)
    }));
  };

  const addTemplate = (template: Omit<Template, 'id'>) => {
    const newTemplate = { ...template, id: generateId() };
    setState(prev => ({ ...prev, templates: [...prev.templates, newTemplate] }));
  };

  const updateTemplate = (id: string, updates: Partial<Template>) => {
    setState(prev => ({
        ...prev,
        templates: prev.templates.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
  };

  const deleteTemplate = (id: string) => {
    setState(prev => ({ ...prev, templates: prev.templates.filter(t => t.id !== id) }));
  };


  return (
    <AppContext.Provider value={{
      ...state,
      theme, toggleTheme,
      addBrand, updateBrand, deleteBrand,
      addDeal, updateDeal, deleteDeal,
      addProject, updateProject,
      addTemplate, updateTemplate, deleteTemplate
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};