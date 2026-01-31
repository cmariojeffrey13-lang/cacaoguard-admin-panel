import React, { useState } from 'react';
import { useAuth } from './services/authContext';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Workers from './components/Workers';
import Detections from './components/Detections';
import Treatments from './components/Treatments';
import Notifications from './components/Notifications';
import Tracking from './components/Tracking';
import { Menu, Bell, Search } from './components/Icons';

const App = () => {
  const { user, loading, logout } = useAuth();
  const [activeModule, setActiveModule] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeModule) {
      case 'dashboard': return <Dashboard />;
      case 'workers': return <Workers />;
      case 'detections': return <Detections />;
      case 'tracking': return <Tracking />;
      case 'treatments': return <Treatments />;
      case 'notifications': return <Notifications />;
      default: return <Dashboard />;
    }
  };

  const getTitle = () => {
     switch (activeModule) {
      case 'dashboard': return 'Resumen General';
      case 'workers': return 'Personal de Campo';
      case 'detections': return 'Monitoreo';
      case 'tracking': return 'Seguimiento Evolutivo';
      case 'treatments': return 'Guía Fitosanitaria';
      case 'notifications': return 'Comunicación';
      default: return 'Panel';
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">Cargando...</div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <Sidebar 
         activeModule={activeModule} 
         setActiveModule={setActiveModule} 
         isOpen={sidebarOpen}
         setIsOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen transition-all duration-300">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-10 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                <Menu className="w-6 h-6" />
             </button>
             <h1 className="text-xl font-bold text-slate-800 hidden sm:block">{getTitle()}</h1>
          </div>

          <div className="flex items-center gap-4">
             {/* Search Bar (Desktop) */}
             <div className="hidden md:flex items-center bg-slate-100 px-3 py-1.5 rounded-lg border border-transparent focus-within:border-emerald-500 focus-within:bg-white transition-all">
                <Search className="w-4 h-4 text-slate-400 mr-2" />
                <input type="text" placeholder="Buscar..." className="bg-transparent border-none outline-none text-sm text-slate-700 w-48" />
             </div>

             <button className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
             </button>
             
             <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 overflow-hidden">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="Admin" />
             </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
           <div className="max-w-7xl mx-auto">
              {renderContent()}
           </div>
        </div>

      </main>
    </div>
  );
};

export default App;