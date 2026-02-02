import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Video, 
  Calendar as CalendarIcon, 
  BookOpen,
  Menu,
  X,
  Palette,
  DollarSign,
  Sun,
  Moon
} from 'lucide-react';
import { AppProvider, useApp } from './store';
import Dashboard from './components/Dashboard';
import BrandCRM from './components/BrandCRM';
import DealsTracker from './components/DealsTracker';
import ProductionPipeline from './components/ProductionPipeline';
import CalendarView from './components/CalendarView';
import ResourceLibrary from './components/ResourceLibrary';
import CreativeStudio from './components/CreativeStudio';
import Financials from './components/Financials';
import { ViewState } from './types';

const AppContent = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useApp();

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`flex items-center w-full px-4 py-3 text-sm font-medium transition-colors rounded-lg mb-1 ${
        currentView === view
          ? 'bg-indigo-600 text-white shadow-md'
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
    >
      <Icon className="w-5 h-5 mr-3" />
      {label}
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden transition-colors duration-200">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-200 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white">CreatorOS</span>
            </div>
            <button 
              className="lg:hidden p-1 text-gray-500 dark:text-gray-400"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <NavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
            <NavItem view="brands" icon={Users} label="Brand CRM" />
            <NavItem view="deals" icon={Briefcase} label="Pitch Tracker" />
            <NavItem view="production" icon={Video} label="Production" />
            <NavItem view="financials" icon={DollarSign} label="Financials" />
            <NavItem view="calendar" icon={CalendarIcon} label="Calendar" />
            <NavItem view="resources" icon={BookOpen} label="Resources" />
            <NavItem view="studio" icon={Palette} label="Creative Studio" />
          </nav>

          <div className="p-4 border-t border-gray-100 dark:border-gray-700">
            <button 
                onClick={toggleTheme}
                className="flex items-center w-full px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg mb-2 transition-colors"
            >
                {theme === 'light' ? <Moon className="w-5 h-5 mr-3" /> : <Sun className="w-5 h-5 mr-3" />}
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-lg p-4">
              <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider mb-1">Status</p>
              <p className="text-sm text-indigo-700 dark:text-indigo-400">All systems operational</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between h-16 px-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <span className="font-semibold text-gray-900 dark:text-white">CreatorOS</span>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        <div className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto h-full">
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'brands' && <BrandCRM />}
            {currentView === 'deals' && <DealsTracker />}
            {currentView === 'production' && <ProductionPipeline />}
            {currentView === 'financials' && <Financials />}
            {currentView === 'calendar' && <CalendarView />}
            {currentView === 'resources' && <ResourceLibrary />}
            {currentView === 'studio' && <CreativeStudio />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}