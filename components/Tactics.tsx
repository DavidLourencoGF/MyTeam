
import React, { useState, useRef, useEffect } from 'react';
import { Player, PlayerPosition } from '../types';

interface TacticsProps {
  players: Player[];
}

interface PitchSlot {
  id: string; // ID do slot (ex: 'slot-1')
  playerId: string | null;
  x: number; // %
  y: number; // %
}

interface SavedFormation {
  id: string;
  name: string;
  slots: { playerId: string | null; x: number; y: number }[];
}

const STORAGE_KEY = 'myteam_v1_tactics';

const Tactics: React.FC<TacticsProps> = ({ players }) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<PitchSlot[]>([]);
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [replacingSlotId, setReplacingSlotId] = useState<string | null>(null);
  const [savedFormations, setSavedFormations] = useState<SavedFormation[]>([]);

  // 1. Carregar táticas salvas
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSavedFormations(JSON.parse(stored));
      } catch (e) {
        console.error("Erro ao carregar táticas", e);
      }
    }
  }, []);

  // 2. Inicializar 11 slots padrão se vazio
  useEffect(() => {
    if (slots.length === 0) {
      const initialSlots: PitchSlot[] = Array.from({ length: 11 }).map((_, i) => ({
        id: `slot-${i}`,
        // Atribui jogadores iniciais sem repetir
        playerId: players[i]?.id || null,
        x: 20 + (i % 3) * 30,
        y: 10 + Math.floor(i / 3) * 20
      }));
      setSlots(initialSlots);
    }
  }, [players]);

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, id: string) => {
    setIsDragging(id);
  };

  const handleDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    const boundedX = Math.max(5, Math.min(95, x));
    const boundedY = Math.max(5, Math.min(95, y));

    setSlots(prev => prev.map(s => 
      s.id === isDragging ? { ...s, x: boundedX, y: boundedY } : s
    ));
  };

  const handleDragEnd = () => setIsDragging(null);

  const swapPlayer = (newPlayerId: string) => {
    // REGRA: Não permitir duplicatas
    const isAlreadyOnPitch = slots.some(s => s.playerId === newPlayerId);
    
    if (isAlreadyOnPitch) {
      alert("Este jogador já está escalado em outra posição!");
      return;
    }

    if (replacingSlotId) {
      setSlots(prev => prev.map(s => 
        s.id === replacingSlotId ? { ...s, playerId: newPlayerId } : s
      ));
      setReplacingSlotId(null);
    }
  };

  const saveTactic = () => {
    const name = prompt("Nome da Tática (ex: 4-3-3 Ofensivo):");
    if (name && name.trim()) {
      const newTactic: SavedFormation = {
        id: Date.now().toString(),
        name: name.trim(),
        slots: slots.map(s => ({ playerId: s.playerId, x: s.x, y: s.y }))
      };
      const updated = [...savedFormations, newTactic];
      setSavedFormations(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      alert(`Tática "${name}" salva com sucesso!`);
    }
  };

  const deleteTactic = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Excluir esta tática?")) {
      const updated = savedFormations.filter(f => f.id !== id);
      setSavedFormations(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const applyFormation = (formation: SavedFormation | '4-3-3' | '4-4-2') => {
    if (typeof formation === 'string') {
      let coords: {x: number, y: number}[] = [];
      if (formation === '4-3-3') {
        coords = [
          {x: 50, y: 90}, {x: 35, y: 75}, {x: 65, y: 75}, {x: 15, y: 70}, {x: 85, y: 70},
          {x: 50, y: 55}, {x: 30, y: 50}, {x: 70, y: 50},
          {x: 50, y: 20}, {x: 25, y: 25}, {x: 75, y: 25}
        ];
      } else {
        coords = [
          {x: 50, y: 90}, {x: 35, y: 75}, {x: 65, y: 75}, {x: 15, y: 70}, {x: 85, y: 70},
          {x: 40, y: 55}, {x: 60, y: 55}, {x: 25, y: 50}, {x: 75, y: 50},
          {x: 40, y: 25}, {x: 60, y: 25}
        ];
      }
      setSlots(prev => prev.map((s, i) => ({ ...s, x: coords[i].x, y: coords[i].y })));
    } else {
      setSlots(prev => prev.map((s, i) => ({
        ...s,
        playerId: formation.slots[i]?.playerId || null,
        x: formation.slots[i]?.x || s.x,
        y: formation.slots[i]?.y || s.y
      })));
    }
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6 lg:gap-8 animate-in slide-in-from-left-4 duration-500 pb-12 text-white">
      {/* Campo de Jogo */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex justify-between items-center bg-black p-4 rounded-2xl border border-zinc-800 shadow-sm">
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-widest">Prancheta Estratégica</h3>
            <p className="text-[10px] text-zinc-400 font-bold">Arraste para posicionar • Clique para substituir</p>
          </div>
          <button 
            onClick={saveTactic}
            className="bg-[var(--primary)] text-[var(--primary-text)] px-5 py-2.5 rounded-xl text-[10px] font-black uppercase shadow-lg shadow-[var(--primary)]/20 active:scale-95 transition-all hover:bg-[var(--primary-hover)] flex items-center gap-2"
          >
            💾 Salvar Tática
          </button>
        </div>

        <div 
          ref={boardRef}
          onMouseMove={handleDrag}
          onTouchMove={handleDrag}
          onMouseUp={handleDragEnd}
          onTouchEnd={handleDragEnd}
          className="min-w-[320px] bg-green-800 rounded-3xl p-4 lg:p-6 relative aspect-[4/5] lg:aspect-[4/3] shadow-2xl border-4 lg:border-8 border-green-900 overflow-hidden select-none touch-none"
        >
          {/* Marcações do Campo */}
          <div className="absolute inset-4 border-2 border-white/20 rounded-lg pointer-events-none"></div>
          <div className="absolute top-1/2 left-4 right-4 h-px bg-white/20 -translate-y-1/2 pointer-events-none"></div>
          <div className="absolute top-1/2 left-1/2 w-32 lg:w-48 h-32 lg:h-48 border-2 border-white/20 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-48 lg:w-64 h-24 lg:h-32 border-2 border-white/20 pointer-events-none"></div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-48 lg:w-64 h-24 lg:h-32 border-2 border-white/20 pointer-events-none"></div>

          {/* Jogadores no Campo */}
          {slots.map((slot) => {
            const player = players.find(p => p.id === slot.playerId);
            return (
              <div 
                key={slot.id}
                onMouseDown={(e) => handleDragStart(e, slot.id)}
                onTouchStart={(e) => handleDragStart(e, slot.id)}
                onClick={() => setReplacingSlotId(slot.id)}
                style={{ 
                  left: `${slot.x}%`, 
                  top: `${slot.y}%`,
                  cursor: isDragging === slot.id ? 'grabbing' : 'grab',
                  transition: isDragging ? 'none' : 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 group z-10 ${isDragging === slot.id ? 'z-20 scale-110' : ''}`}
              >
                <div className={`w-9 h-9 lg:w-11 lg:h-11 rounded-full border-2 border-white shadow-xl flex items-center justify-center font-black text-[11px] lg:text-sm text-[var(--primary-text)] relative transition-transform group-hover:scale-110 ${player?.position === PlayerPosition.GK ? 'bg-amber-500' : 'bg-[var(--primary)]'} ${!player ? 'bg-slate-700/50 border-dashed border-slate-400' : ''}`}>
                  {player ? player.number : '?'}
                  <div className="absolute -top-1 -right-1 bg-white text-black w-4 h-4 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                    <span className="text-[8px]">🔄</span>
                  </div>
                </div>
                <div className="bg-black/90 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] lg:text-[10px] text-white font-black whitespace-nowrap shadow-sm border border-white/10 uppercase tracking-tighter">
                  {player ? player.name.split(' ')[0] : 'Vazio'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Painel Lateral */}
      <div className="space-y-6">
        {replacingSlotId ? (
          <div className="bg-black p-5 rounded-3xl shadow-xl border-2 border-[var(--primary)] animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
               <h3 className="text-xs font-black text-white uppercase tracking-widest">Escolher Atleta</h3>
               <button onClick={() => setReplacingSlotId(null)} className="text-zinc-400 hover:text-white text-[10px] font-black">CANCELAR</button>
            </div>
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
              {players.map(p => {
                const alreadyOnPitch = slots.some(s => s.playerId === p.id);
                return (
                  <button
                    key={p.id}
                    disabled={alreadyOnPitch}
                    onClick={() => swapPlayer(p.id)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition-all text-left group ${
                      alreadyOnPitch 
                        ? 'bg-zinc-800 border-zinc-700 opacity-40 cursor-not-allowed' 
                        : 'bg-zinc-800 border-zinc-700 hover:border-[var(--primary)]/50 hover:bg-black/50'
                    }`}
                  >
                    <img src={p.photo} className="w-9 h-9 rounded-lg object-cover grayscale group-hover:grayscale-0 transition-all" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-black text-white truncate">{p.name}</p>
                      <p className="text-[8px] font-bold text-zinc-400 uppercase">{p.position}</p>
                    </div>
                    {alreadyOnPitch && <span className="text-[7px] font-black text-zinc-500 border border-zinc-600 px-1.5 py-0.5 rounded uppercase">Em Campo</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <div className="bg-black p-5 rounded-3xl shadow-sm border border-zinc-800">
              <h3 className="text-xs font-black text-white uppercase tracking-widest mb-4">Estratégias Rápidas</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => applyFormation('4-3-3')} className="p-3 rounded-xl bg-zinc-800 border border-zinc-700 text-[10px] font-black text-zinc-300 hover:bg-[var(--primary-light)] hover:text-[var(--primary)] transition-all uppercase">4-3-3 Padrão</button>
                  <button onClick={() => applyFormation('4-4-2')} className="p-3 rounded-xl bg-zinc-800 border border-zinc-700 text-[10px] font-black text-zinc-300 hover:bg-[var(--primary-light)] hover:text-[var(--primary)] transition-all uppercase">4-4-2 Padrão</button>
                </div>
                
                {savedFormations.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-zinc-800">
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Minhas Táticas</p>
                    <div className="grid grid-cols-1 gap-2">
                      {savedFormations.map((f) => (
                        <div key={f.id} className="group relative">
                          <button 
                            onClick={() => applyFormation(f)}
                            className="w-full p-3 rounded-xl bg-[var(--primary-light)] border border-[var(--primary)]/10 text-[10px] font-black text-[var(--primary-text-alt)] text-left hover:bg-[var(--primary-light)] transition-all uppercase flex items-center gap-3"
                          >
                            <span className="text-[var(--primary)]/40">⭐</span>
                            <span className="truncate pr-8">{f.name}</span>
                          </button>
                          <button 
                            onClick={(e) => deleteTactic(f.id, e)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-rose-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            🗑️
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-black p-5 rounded-3xl shadow-sm border border-zinc-800">
              <h3 className="text-xs font-black text-white uppercase tracking-widest mb-4">Titulares Selecionados</h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {slots.map((s, idx) => {
                  const p = players.find(player => player.id === s.playerId);
                  return (
                    <div key={s.id} className="flex items-center gap-3 p-2 rounded-xl bg-zinc-800 border border-zinc-700">
                      <div className="w-7 h-7 rounded-full bg-[var(--primary)] text-[var(--primary-text)] flex items-center justify-center text-[10px] font-black">
                        {p ? p.number : '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-black text-white truncate">{p ? p.name : 'Vaga em Aberto'}</p>
                        <p className="text-[8px] font-bold text-zinc-400 uppercase">{p ? p.position : 'Não definido'}</p>
                      </div>
                      <div className={`w-2 h-2 rounded-full ${p ? 'bg-green-500 shadow-sm' : 'bg-zinc-500'}`}></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #181818; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Tactics;