
import React, { useState, useRef, useEffect } from 'react';
import Settings from './Settings';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tabs = [
    { id: 'dashboard', label: 'Painel', icon: '📊' },
    { id: 'board', label: 'Diretoria', icon: '🏢' },
    { id: 'players', label: 'Elenco', icon: '👥' },
    { id: 'matches', label: 'Jogos', icon: '⚽' },
    { id: 'tactics', label: 'Tática', icon: '📋' },
    { id: 'finances', label: 'Finanças', icon: '💰' },
  ];

  return (
    <div className="flex h-screen bg-zinc-900 overflow-hidden flex-col lg:flex-row text-zinc-200">
      {/* Desktop Sidebar - Hidden on Mobile */}
      <aside 
        className={`hidden lg:flex ${
          isCollapsed ? 'w-20' : 'w-64'
        } bg-black text-white flex-col shadow-xl z-20 transition-all duration-300 ease-in-out relative`}
      >
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 bg-[var(--primary)] text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg hover:bg-[var(--primary-hover)] transition-colors z-30"
        >
          <span className={`text-[10px] transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}>◀</span>
        </button>

        <div className={`p-6 border-b border-zinc-900 flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="min-w-[40px] w-10 h-10 bg-[var(--primary)] rounded-lg flex items-center justify-center font-bold text-xl flex-shrink-0 text-[var(--primary-text)]">MT</div>
          {!isCollapsed && <h1 className="text-xl font-bold tracking-tight whitespace-nowrap">MyTeam</h1>}
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center rounded-xl transition-all duration-200 group relative ${
                isCollapsed ? 'justify-center px-0 py-3' : 'px-4 py-3 gap-3'
              } ${
                activeTab === tab.id
                  ? 'bg-[var(--primary)] text-[var(--primary-text)] shadow-lg'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              {!isCollapsed && <span className="font-medium">{tab.label}</span>}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Combined Mobile Top Header & Navigation */}
        <header className="sticky top-0 z-50 bg-black/50 backdrop-blur-xl border-b border-zinc-800">
          {/* Top Row: Logo & Profile */}
          <div className="h-14 flex items-center justify-between px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="lg:hidden w-8 h-8 bg-[var(--primary)] rounded flex items-center justify-center font-bold text-[var(--primary-text)] text-sm">MT</div>
              <h2 className="text-base lg:text-lg font-bold text-white capitalize">
                {tabs.find(t => t.id === activeTab)?.label || activeTab}
              </h2>
            </div>
            <div className="flex items-center gap-3 relative" ref={userMenuRef}>
              <button className="p-2 text-zinc-400 hover:text-[var(--primary)] transition-colors rounded-full">🔔</button>
              <button onClick={() => setIsUserMenuOpen(prev => !prev)}>
                <img 
                  src="https://picsum.photos/seed/coach/40/40" 
                  alt="Avatar" 
                  className={`w-8 h-8 lg:w-9 lg:h-9 rounded-full ring-2 object-cover transition-all ${isUserMenuOpen ? 'ring-[var(--primary)]' : 'ring-[var(--primary-light)]'}`}
                />
              </button>

              {/* User Menu Dropdown */}
              {isUserMenuOpen && (
                <div className="absolute top-full right-0 mt-3 w-48 bg-black rounded-2xl shadow-xl border border-zinc-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-2 space-y-1">
                    <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors">
                      <span className="text-base">👤</span> Meu Perfil
                    </a>
                    <button onClick={() => { setIsSettingsOpen(true); setIsUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors">
                      <span className="text-base">⚙️</span> Configurações
                    </button>
                  </div>
                  <div className="p-2 border-t border-zinc-800">
                    <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition-colors">
                      <span className="text-base">🚪</span> Sair
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Row: Mobile Navigation Menu (Visible only on mobile) */}
          <nav className="lg:hidden flex items-center justify-between px-2 pb-2 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center py-2 px-1 gap-1 transition-all rounded-xl ${
                  activeTab === tab.id 
                    ? 'bg-[var(--primary-light)] text-[var(--primary)]' 
                    : 'text-zinc-400'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span className="text-[9px] font-bold uppercase tracking-wider">{tab.id === 'dashboard' ? 'Início' : tab.label}</span>
                {activeTab === tab.id && (
                  <div className="h-1 w-4 bg-[var(--primary)] rounded-full mt-0.5 animate-in zoom-in duration-300"></div>
                )}
              </button>
            ))}
          </nav>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 min-h-0">
          {children}
        </div>
        
        {isSettingsOpen && <Settings isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />}
      </main>
    </div>
  );
};

export default Layout;