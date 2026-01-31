import React from "react";
import { useAuth } from "../services/authContext";
import { LayoutDashboard, Users, ScanEye, FirstAid, Bell, Leaf, Activity } from "./Icons";

interface SidebarProps {
  activeModule: string;
  setActiveModule: (module: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeModule, setActiveModule, isOpen, setIsOpen }) => {
  // ✅ Hook debe ir dentro del componente
  const { logout } = useAuth();

  const menuItems = [
    { id: "dashboard", label: "Reportes y Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: "detections", label: "Detecciones Moniliasis", icon: <ScanEye className="w-5 h-5" /> },
    { id: "tracking", label: "Seguimiento (Historial)", icon: <Activity className="w-5 h-5" /> },
    { id: "workers", label: "Trabajadores", icon: <Users className="w-5 h-5" /> },
    { id: "treatments", label: "Tratamientos", icon: <FirstAid className="w-5 h-5" /> },
    { id: "notifications", label: "Notificaciones", icon: <Bell className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-30 h-screen transition-transform duration-300 ease-in-out bg-slate-900 text-white w-64 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Logo Area */}
          <div className="h-16 flex items-center px-6 border-b border-slate-700 bg-slate-950">
            <div className="flex items-center gap-2 text-emerald-400">
              <Leaf className="w-6 h-6" />
              <span className="font-bold text-lg tracking-wide text-white">CacaoGuard</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      setActiveModule(item.id);
                      if (window.innerWidth < 768) setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all ${
                      activeModule === item.id
                        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/50"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer User Info */}
          <div className="p-4 border-t border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-500 to-orange-600 flex items-center justify-center text-xs font-bold">
                AD
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Administradora</p>
                <p className="text-xs text-slate-500 truncate">Finca San Antonio</p>
              </div>
            </div>

            {/* ✅ Botón Cerrar sesión */}
            <button
              onClick={logout}
              className="mt-3 w-full px-3 py-2 rounded-lg text-sm font-semibold border border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white transition"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
