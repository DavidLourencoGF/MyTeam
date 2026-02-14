
import React, { useState, useRef } from 'react';
import { Director, InventoryItem } from '../types';
import { INITIAL_DIRECTORS, INITIAL_INVENTORY } from '../constants';

interface BoardProps {
  teamName: string;
  setTeamName: (name: string) => void;
  crest: string | null;
  setCrest: (crest: string | null) => void;
  foundationDate: string;
  setFoundationDate: (date: string) => void;
}

const Board: React.FC<BoardProps> = ({ 
  teamName, setTeamName, crest, setCrest, foundationDate, setFoundationDate 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [directors, setDirectors] = useState<Director[]>(INITIAL_DIRECTORS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);

  // Modais State
  const [isDirectorModalOpen, setIsDirectorModalOpen] = useState(false);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);

  // Form States
  const [directorForm, setDirectorForm] = useState({ name: '', role: '' });
  const [inventoryForm, setInventoryForm] = useState({ name: '', quantity: '', condition: 'Bom' as const });

  const handleCrestUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCrest(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddDirector = (e: React.FormEvent) => {
    e.preventDefault();
    if (directorForm.name && directorForm.role) {
      setDirectors([...directors, { 
        id: Date.now().toString(), 
        name: directorForm.name, 
        role: directorForm.role 
      }]);
      setDirectorForm({ name: '', role: '' });
      setIsDirectorModalOpen(false);
    }
  };

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(inventoryForm.quantity);
    if (inventoryForm.name && !isNaN(qty)) {
      setInventory([...inventory, { 
        id: Date.now().toString(), 
        name: inventoryForm.name, 
        quantity: qty, 
        condition: inventoryForm.condition 
      }]);
      setInventoryForm({ name: '', quantity: '', condition: 'Bom' });
      setIsInventoryModalOpen(false);
    }
  };

  const removeDirector = (id: string) => {
    setDirectors(directors.filter(d => d.id !== id));
  };

  const removeInventoryItem = (id: string) => {
    setInventory(inventory.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-left-4 duration-500 pb-12 text-white">
      {/* Seção Identidade do Clube */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-black p-6 lg:p-8 rounded-3xl border border-zinc-800 shadow-sm space-y-6">
          <div className="flex items-center gap-6">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-24 h-24 lg:w-32 lg:h-32 bg-zinc-900 border-2 border-dashed border-zinc-800 rounded-3xl flex items-center justify-center cursor-pointer hover:border-[var(--primary)] transition-colors overflow-hidden group"
            >
              {crest ? (
                <img src={crest} className="w-full h-full object-contain" alt="Escudo" />
              ) : (
                <div className="text-center p-4">
                  <span className="text-2xl">🛡️</span>
                  <p className="text-[9px] font-black uppercase mt-1 text-zinc-500 group-hover:text-[var(--primary)]">Alterar Escudo</p>
                </div>
              )}
              <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleCrestUpload} />
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1 ml-1">Nome da Equipe</label>
                <input 
                  type="text" 
                  value={teamName} 
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full text-xl lg:text-2xl font-black text-white bg-transparent border-b-2 border-transparent focus:border-[var(--primary)] outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1 ml-1">Data de Fundação</label>
                <input 
                  type="date" 
                  value={foundationDate} 
                  onChange={(e) => setFoundationDate(e.target.value)}
                  className="text-sm font-bold text-white bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Resumo Institucional */}
        <div className="bg-zinc-950 text-white p-6 lg:p-8 rounded-3xl shadow-xl flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-32 h-32 bg-[var(--primary)]/10 rounded-full blur-3xl"></div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Status Administrativo</p>
            <h3 className="text-2xl font-black">Clube Ativo</h3>
          </div>
          <div className="mt-6 flex items-center gap-3">
             <div className="flex-1 text-center bg-white/5 p-3 rounded-2xl border border-white/10">
                <p className="text-[9px] font-black uppercase opacity-40">Diretores</p>
                <p className="text-xl font-black">{directors.length}</p>
             </div>
             <div className="flex-1 text-center bg-white/5 p-3 rounded-2xl border border-white/10">
                <p className="text-[9px] font-black uppercase opacity-40">Patrimônio</p>
                <p className="text-xl font-black">{inventory.length}</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Gestão de Diretores */}
        <div className="bg-black p-6 lg:p-8 rounded-3xl border border-zinc-800 shadow-sm flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Corpo Diretivo</h3>
              <p className="text-xs text-zinc-400 font-medium">Liderança e governança do clube</p>
            </div>
            <button 
              onClick={() => setIsDirectorModalOpen(true)}
              className="w-10 h-10 bg-[var(--primary)] text-[var(--primary-text)] rounded-xl flex items-center justify-center shadow-lg shadow-[var(--primary)]/20 active:scale-95 transition-all"
            >
              +
            </button>
          </div>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
            {directors.map(director => (
              <div key={director.id} className="group flex items-center justify-between p-4 bg-zinc-900 rounded-2xl border border-transparent hover:border-[var(--primary)]/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[var(--primary-light)] rounded-xl flex items-center justify-center font-black text-[var(--primary-text-alt)] text-xs">
                    {director.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-black text-white uppercase tracking-tight leading-none mb-1">{director.name}</p>
                    <p className="text-[9px] font-bold text-[var(--primary)] uppercase tracking-widest">{director.role}</p>
                  </div>
                </div>
                <button 
                  onClick={() => removeDirector(director.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-rose-400 hover:text-rose-600 transition-all"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Gestão de Inventário */}
        <div className="bg-black p-6 lg:p-8 rounded-3xl border border-zinc-800 shadow-sm flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Inventário e Patrimônio</h3>
              <p className="text-xs text-zinc-400 font-medium">Controle de materiais e equipamentos</p>
            </div>
            <button 
              onClick={() => setIsInventoryModalOpen(true)}
              className="w-10 h-10 bg-zinc-900 text-white rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition-all"
            >
              +
            </button>
          </div>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
            {inventory.map(item => (
              <div key={item.id} className="group flex items-center justify-between p-4 bg-zinc-900 rounded-2xl border border-transparent hover:border-zinc-800 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center text-lg">
                    📦
                  </div>
                  <div>
                    <p className="text-sm font-black text-white uppercase tracking-tight leading-none mb-1">{item.name}</p>
                    <p className={`text-[9px] font-bold uppercase tracking-widest ${
                      item.condition === 'Novo' ? 'text-emerald-400' : 
                      item.condition === 'Bom' ? 'text-blue-400' : 'text-amber-400'
                    }`}>
                      {item.condition}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-black text-white">{item.quantity}</p>
                    <p className="text-[8px] font-black uppercase text-zinc-500 tracking-widest">Unidades</p>
                  </div>
                  <button 
                    onClick={() => removeInventoryItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-rose-400 hover:text-rose-600 transition-all"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Novo Diretor */}
      {isDirectorModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-black w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-zinc-800">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black uppercase tracking-tighter text-white">Adicionar Diretor</h3>
                <button onClick={() => setIsDirectorModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors">✕</button>
              </div>
              <form onSubmit={handleAddDirector} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Nome Completo</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all"
                    value={directorForm.name}
                    onChange={(e) => setDirectorForm({...directorForm, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Cargo / Função</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all"
                    value={directorForm.role}
                    onChange={(e) => setDirectorForm({...directorForm, role: e.target.value})}
                  />
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsDirectorModalOpen(false)} className="flex-1 py-4 bg-zinc-800 text-zinc-300 rounded-2xl font-black text-[10px] uppercase hover:bg-zinc-700 transition-colors">Cancelar</button>
                  <button type="submit" className="flex-1 py-4 bg-[var(--primary)] text-[var(--primary-text)] rounded-2xl font-black text-[10px] uppercase shadow-lg shadow-[var(--primary)]/20 active:scale-95 transition-all">Salvar Diretor</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Novo Item de Inventário */}
      {isInventoryModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-black w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-zinc-800">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black uppercase tracking-tighter text-white">Adicionar Patrimônio</h3>
                <button onClick={() => setIsInventoryModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors">✕</button>
              </div>
              <form onSubmit={handleAddInventory} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Nome do Item</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold focus:ring-2 focus:ring-zinc-600 outline-none transition-all"
                    value={inventoryForm.name}
                    onChange={(e) => setInventoryForm({...inventoryForm, name: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Quantidade</label>
                    <input 
                      required 
                      type="number" 
                      min="1"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold focus:ring-2 focus:ring-zinc-600 outline-none transition-all"
                      value={inventoryForm.quantity}
                      onChange={(e) => setInventoryForm({...inventoryForm, quantity: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Estado</label>
                    <select 
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold outline-none appearance-none cursor-pointer"
                      value={inventoryForm.condition}
                      onChange={(e) => setInventoryForm({...inventoryForm, condition: e.target.value as any})}
                    >
                      <option value="Novo">Novo</option>
                      <option value="Bom">Bom</option>
                      <option value="Desgastado">Desgastado</option>
                    </select>
                  </div>
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsInventoryModalOpen(false)} className="flex-1 py-4 bg-zinc-800 text-zinc-300 rounded-2xl font-black text-[10px] uppercase hover:bg-zinc-700 transition-colors">Cancelar</button>
                  <button type="submit" className="flex-1 py-4 bg-zinc-900 text-white rounded-2xl font-black text-[10px] uppercase shadow-lg active:scale-95 transition-all">Salvar Item</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Board;