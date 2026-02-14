
import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { themes, themeDisplayNames } from '../contexts/ThemeContext';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({ isOpen, onClose }) => {
  const { theme: currentTheme, setTheme } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-black w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-zinc-800">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
                <h3 className="text-xl font-black uppercase tracking-tighter text-white">Configurações</h3>
                <p className="text-xs text-zinc-400 font-medium italic">Personalize sua experiência MyTeam</p>
            </div>
            <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">✕</button>
          </div>
          
          <div className="space-y-4">
            <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Paleta de Cores</label>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(themes).map(([themeName, themeColors]) => (
                <button
                  key={themeName}
                  onClick={() => setTheme(themeName)}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    currentTheme === themeName ? 'border-[var(--primary)] shadow-lg shadow-[var(--primary)]/20' : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                  style={{'--primary': themeColors['--primary']} as React.CSSProperties}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: themeColors['--primary'] }}>
                        {currentTheme === themeName ? '✓' : ''}
                    </div>
                    <span className="text-sm font-bold text-white">{themeDisplayNames[themeName]}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-8 flex justify-end">
            <button onClick={onClose} className="py-3 px-6 bg-[var(--primary)] text-[var(--primary-text)] rounded-2xl font-black text-[10px] uppercase shadow-lg shadow-[var(--primary)]/20 active:scale-95 transition-all">
                Concluído
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;