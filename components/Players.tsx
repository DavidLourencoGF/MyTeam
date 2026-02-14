
import React, { useState, useRef } from 'react';
import { Player, PlayerPosition } from '../types';

interface PlayersProps {
  players: Player[];
  setPlayers: React.Dispatch<React.SetStateAction<Player[]>>;
  onDeletePlayer: (id: string) => void;
}

const Players: React.FC<PlayersProps> = ({ players, setPlayers, onDeletePlayer }) => {
  const [filter, setFilter] = useState<PlayerPosition | 'Todos'>('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalView, setModalView] = useState<'add' | 'edit' | null>(null);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State - Agora focado apenas em dados cadastrais
  const [formData, setFormData] = useState({
    name: '',
    number: '',
    position: PlayerPosition.FWD,
    bio: '',
    photo: '',
  });

  // Image Editing State
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [rawPhoto, setRawPhoto] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const filteredPlayers = filter === 'Todos' 
    ? players 
    : players.filter(p => p.position === filter);

  const resetForm = () => {
    setFormData({
      name: '',
      number: '',
      position: PlayerPosition.FWD,
      bio: '',
      photo: '',
    });
    setRawPhoto(null);
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setEditingPlayerId(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalView('add');
    setIsModalOpen(true);
  };

  const openEditModal = (player: Player) => {
    setFormData({
      name: player.name,
      number: player.number.toString(),
      position: player.position,
      bio: player.bio || '',
      photo: player.photo,
    });
    setRawPhoto(player.photo);
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setEditingPlayerId(player.id);
    setModalView('edit');
    setIsModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setRawPhoto(result);
        setFormData(prev => ({ ...prev, photo: result }));
        setZoom(1);
        setPosition({ x: 0, y: 0 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (!rawPhoto) return;
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setDragStart({ x: clientX - position.x, y: clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !rawPhoto) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setPosition({
      x: clientX - dragStart.x,
      y: clientY - dragStart.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const processFinalImage = (imageSrc: string, currentZoom: number, pos: {x: number, y: number}): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = imageSrc;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const outputSize = 400; 
        canvas.width = outputSize;
        canvas.height = outputSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(imageSrc);
        const containerSize = 128; 
        const minDim = Math.min(img.width, img.height);
        const sourceSize = minDim / currentZoom;
        const sx = ((img.width - sourceSize) / 2) - (pos.x * (img.width / containerSize) / currentZoom);
        const sy = ((img.height - sourceSize) / 2) - (pos.y * (img.height / containerSize) / currentZoom);
        ctx.drawImage(img, sx, sy, sourceSize, sourceSize, 0, 0, outputSize, outputSize);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(imageSrc);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let finalPhoto = formData.photo;
    if (rawPhoto && (zoom > 1 || position.x !== 0 || position.y !== 0)) {
      finalPhoto = await processFinalImage(rawPhoto, zoom, position);
    }

    if (modalView === 'add') {
      const newPlayer: Player = {
        id: Date.now().toString(),
        name: formData.name,
        number: parseInt(formData.number) || 0,
        position: formData.position,
        photo: finalPhoto || `https://picsum.photos/seed/${Date.now()}/200/200`,
        bio: formData.bio,
        stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 }
      };
      setPlayers(prev => [...prev, newPlayer]);
    } else if (modalView === 'edit' && editingPlayerId) {
      setPlayers(prev => prev.map(p => 
        p.id === editingPlayerId 
          ? { 
              ...p, 
              name: formData.name, 
              number: parseInt(formData.number) || 0, 
              position: formData.position,
              bio: formData.bio,
              photo: finalPhoto
            } 
          : p
      ));
    }
    setIsModalOpen(false);
    resetForm();
  };

  const handleDeletePlayer = (id: string, name: string) => {
    // A confirmação foi removida para evitar bloqueios do navegador.
    onDeletePlayer(id);
    if (isModalOpen) {
        setIsModalOpen(false);
        resetForm();
    }
  };

  const editingPlayer = players.find(p => p.id === editingPlayerId);

  return (
    <div className="space-y-4 lg:space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-8 text-white">
      {/* Header & Filter */}
      <div className="bg-black p-4 lg:p-6 rounded-2xl shadow-sm border border-zinc-800 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-white">Gestão de Elenco</h3>
          <span className="text-xs font-medium text-zinc-400">{players.length} Atletas</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {['Todos', ...Object.values(PlayerPosition)].map((pos) => (
            <button
              key={pos}
              onClick={() => setFilter(pos as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filter === pos ? 'bg-[var(--primary)] text-[var(--primary-text)] shadow-md' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              {pos}
            </button>
          ))}
        </div>
        <button 
          onClick={openAddModal}
          className="w-full bg-[var(--primary)] text-[var(--primary-text)] py-3 rounded-xl font-bold shadow-lg shadow-[var(--primary)]/20 active:scale-95 transition-transform flex items-center justify-center gap-2"
        >
          <span className="text-xl">+</span> Adicionar Novo Atleta
        </button>
      </div>

      {/* Grid de Atletas */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
        {filteredPlayers.map((player) => {
          const isGK = player.position === PlayerPosition.GK;
          return (
            <div key={player.id} className="bg-black rounded-3xl overflow-hidden shadow-sm border border-zinc-800 flex items-center p-4 gap-4 relative group hover:border-[var(--primary)]/50 transition-colors">
              <div className="relative flex-shrink-0">
                <img src={player.photo} className="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl object-cover shadow-md" alt={player.name} />
                <div className="absolute -top-2 -left-2 bg-zinc-900 text-white min-w-[24px] h-6 px-1 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-black">
                  {player.number}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm lg:text-base font-bold text-white truncate pr-2">{player.name}</h3>
                    <p className={`${isGK ? 'text-amber-500' : 'text-[var(--primary)]'} font-bold text-[10px] lg:text-xs uppercase tracking-wider mb-2`}>
                      {player.position}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button 
                        onClick={() => openEditModal(player)} 
                        className="p-1.5 bg-zinc-800 hover:bg-[var(--primary-light)] text-zinc-400 hover:text-[var(--primary)] rounded-lg transition-colors"
                        title="Editar Perfil"
                    >✏️</button>
                    <button 
                        onClick={() => handleDeletePlayer(player.id, player.name)} 
                        className="p-1.5 bg-zinc-800 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-500 rounded-lg transition-colors"
                        title="Excluir Atleta"
                    >🗑️</button>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-1 items-center bg-zinc-900/50 p-2 rounded-xl">
                  <div className="text-center">
                    <p className="text-[8px] text-zinc-400 font-bold uppercase">Jogos</p>
                    <p className="text-xs font-black text-white">{player.stats.matches}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[8px] text-zinc-400 font-bold uppercase">{isGK ? 'Defesas' : 'Gols'}</p>
                    <p className="text-xs font-black text-white">{isGK ? (player.stats.saves || 0) : player.stats.goals}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[8px] text-zinc-400 font-bold uppercase">{isGK ? 'Pênaltis' : 'Assis.'}</p>
                    <p className="text-xs font-black text-white">{isGK ? (player.stats.penalties || 0) : player.stats.assists}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[8px] text-zinc-400 font-bold uppercase">AM</p>
                    <p className="text-xs font-black text-amber-500">{player.stats.yellowCards}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[8px] text-zinc-400 font-bold uppercase">VM</p>
                    <p className="text-xs font-black text-red-500">{player.stats.redCards}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end lg:items-center justify-center p-0 lg:p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-black w-full max-w-md rounded-t-3xl lg:rounded-3xl shadow-2xl overflow-hidden border border-zinc-800">
             <div className="p-6 lg:p-8 max-h-[90vh] overflow-y-auto scrollbar-hide">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white">{modalView === 'add' ? 'Novo Atleta' : 'Editar Atleta'}</h3>
                  <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 text-xl">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex flex-col items-center gap-3">
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`w-32 h-32 rounded-3xl bg-zinc-900 border-2 border-dashed border-zinc-800 flex items-center justify-center overflow-hidden transition-colors relative group select-none cursor-pointer`}
                      >
                        {rawPhoto ? (
                          <img src={rawPhoto} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center p-2 text-zinc-500">
                             <span className="text-3xl">📸</span>
                             <p className="text-[10px] font-bold uppercase mt-1">Foto do Atleta</p>
                          </div>
                        )}
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Nome Completo</label>
                    <input required type="text" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Número</label>
                      <input required type="number" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white" value={formData.number} onChange={(e) => setFormData({...formData, number: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Posição</label>
                      <select className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white appearance-none" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value as PlayerPosition})}>
                        {Object.values(PlayerPosition).map(pos => <option key={pos} value={pos}>{pos}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Estatísticas - Apenas Leitura no Modo Edição */}
                  {modalView === 'edit' && editingPlayer && (
                    <div className="bg-[var(--primary-light)] p-4 rounded-2xl border border-[var(--primary)]/20 space-y-2">
                       <p className="text-[10px] font-black text-[var(--primary-text-alt)] uppercase tracking-widest text-center">Estatísticas da Temporada (Via Jogos)</p>
                       <div className="grid grid-cols-5 gap-2 text-center">
                          <div><p className="text-[8px] font-bold text-[var(--primary-text-alt)]/60">JOG</p><p className="text-xs font-black text-[var(--primary-text-alt)]">{editingPlayer.stats.matches}</p></div>
                          {editingPlayer.position === PlayerPosition.GK ? (
                            <>
                              <div><p className="text-[8px] font-bold text-[var(--primary-text-alt)]/60">DEF</p><p className="text-xs font-black text-[var(--primary-text-alt)]">{editingPlayer.stats.saves || 0}</p></div>
                              <div><p className="text-[8px] font-bold text-[var(--primary-text-alt)]/60">PEN</p><p className="text-xs font-black text-[var(--primary-text-alt)]">{editingPlayer.stats.penalties || 0}</p></div>
                            </>
                          ) : (
                            <>
                              <div><p className="text-[8px] font-bold text-[var(--primary-text-alt)]/60">GOL</p><p className="text-xs font-black text-[var(--primary-text-alt)]">{editingPlayer.stats.goals}</p></div>
                              <div><p className="text-[8px] font-bold text-[var(--primary-text-alt)]/60">ASS</p><p className="text-xs font-black text-[var(--primary-text-alt)]">{editingPlayer.stats.assists}</p></div>
                            </>
                          )}
                          <div><p className="text-[8px] font-bold text-[var(--primary-text-alt)]/60">AM</p><p className="text-xs font-black text-amber-600">{editingPlayer.stats.yellowCards}</p></div>
                          <div><p className="text-[8px] font-bold text-[var(--primary-text-alt)]/60">VM</p><p className="text-xs font-black text-red-600">{editingPlayer.stats.redCards}</p></div>
                       </div>
                       <p className="text-[8px] text-[var(--primary-text-alt)]/40 italic text-center">*Dados calculados automaticamente a partir da aba "JOGOS"</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Bio / Descrição</label>
                    <textarea className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm min-h-[80px] text-white" value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})}></textarea>
                  </div>
                  <div className="pt-4 flex flex-col gap-3">
                    <div className="flex gap-3">
                      <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-zinc-800 text-zinc-300 rounded-xl font-bold text-sm">Cancelar</button>
                      <button type="submit" className="flex-1 py-3 bg-[var(--primary)] text-[var(--primary-text)] rounded-xl font-bold shadow-lg shadow-[var(--primary)]/20 text-sm">Confirmar</button>
                    </div>
                    {modalView === 'edit' && editingPlayerId && (
                      <button type="button" onClick={() => handleDeletePlayer(editingPlayerId, formData.name)} className="w-full py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl font-bold text-sm">Excluir Perfil do Atleta</button>
                    )}
                  </div>
                </form>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Players;