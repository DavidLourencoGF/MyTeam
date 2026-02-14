
import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Match, Player, MatchPlayerPerformance, PlayerPosition } from '../types';

interface ScheduleProps {
  matches: Match[];
  setMatches: React.Dispatch<React.SetStateAction<Match[]>>;
  players: Player[];
  teamName: string;
  crest: string | null;
}

const Schedule: React.FC<ScheduleProps> = ({ matches, setMatches, players, teamName, crest }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  
  const [formData, setFormData] = useState({
    opponent: '',
    opponentLogo: '',
    date: '',
    time: '15:00',
    venue: 'Casa' as 'Casa' | 'Fora',
    myTeamScore: 0,
    opponentScore: 0,
    squad: [] as string[],
    performances: [] as MatchPlayerPerformance[]
  });

  const oppLogoRef = useRef<HTMLInputElement>(null);

  const handleExportMatchReportPDF = (match: Match) => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('Relatório da Partida', 14, 22);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.text(`Data: ${new Date(match.date + 'T00:00:00').toLocaleDateString('pt-BR')} às ${match.time}`, 14, 30);
    doc.text(`Local: ${match.venue}`, 14, 35);
    
    autoTable(doc, {
      startY: 45,
      head: [['Mandante', 'Placar', 'Visitante']],
      body: [[
        match.venue === 'Casa' ? teamName : match.opponent,
        `${match.myTeamScore} x ${match.opponentScore}`,
        match.venue === 'Casa' ? match.opponent : teamName
      ]],
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59] },
      styles: { halign: 'center' }
    });
    
    const tableData = match.performances?.map(perf => {
      const player = players.find(p => p.id === perf.playerId);
      return [
        player?.name || 'N/A',
        perf.goals,
        perf.assists,
        perf.yellowCards,
        perf.redCards,
        `${perf.minutes} min`
      ];
    }) || [];

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 15,
      head: [['Atleta', 'Gols', 'Assist.', 'C. Amarelo', 'C. Vermelho', 'Minutos']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [30, 41, 59] },
    });

    doc.save(`relatorio-${teamName}-vs-${match.opponent}.pdf`);
  };

  const resetForm = () => {
    setFormData({
      opponent: '',
      opponentLogo: '',
      date: new Date().toISOString().split('T')[0],
      time: '15:00',
      venue: 'Casa',
      myTeamScore: 0,
      opponentScore: 0,
      squad: [],
      performances: []
    });
    setEditingId(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalMode('add');
    setIsModalOpen(true);
  };

  const openEditModal = (match: Match) => {
    setFormData({
      opponent: match.opponent,
      opponentLogo: match.opponentLogo || '',
      date: match.date,
      time: match.time || '15:00',
      venue: match.venue,
      myTeamScore: match.myTeamScore,
      opponentScore: match.opponentScore,
      squad: match.squad || [],
      performances: match.performances || []
    });
    setEditingId(match.id);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const openReport = (match: Match) => {
    setSelectedMatch(match);
    setIsReportOpen(true);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, opponentLogo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const togglePlayerInSquad = (playerId: string) => {
    setFormData(prev => {
      const isSelected = prev.squad.includes(playerId);
      const player = players.find(p => p.id === playerId);
      if (isSelected) {
        return { 
          ...prev, 
          squad: prev.squad.filter(id => id !== playerId),
          performances: prev.performances.filter(p => p.playerId !== playerId)
        };
      } else {
        const newPerformance: MatchPlayerPerformance = {
          playerId,
          goals: 0,
          assists: 0,
          yellowCards: 0,
          redCards: 0,
          minutes: 90,
          saves: player?.position === PlayerPosition.GK ? 0 : undefined,
          penalties: player?.position === PlayerPosition.GK ? 0 : undefined,
        };
        return { 
          ...prev, 
          squad: [...prev.squad, playerId],
          performances: [...prev.performances, newPerformance]
        };
      }
    });
  };

  const updatePerformance = (playerId: string, field: keyof MatchPlayerPerformance, value: any) => {
    setFormData(prev => ({
      ...prev,
      performances: prev.performances.map(p => 
        p.playerId === playerId ? { ...p, [field]: value } : p
      )
    }));
  };

  const handleTimeChange = (type: 'hour' | 'minute', val: string) => {
    const [h, m] = formData.time.split(':');
    const newTime = type === 'hour' ? `${val}:${m}` : `${h}:${val}`;
    setFormData({ ...formData, time: newTime });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let result: 'Vitória' | 'Derrota' | 'Empate' = 'Empate';
    if (formData.myTeamScore > formData.opponentScore) result = 'Vitória';
    if (formData.myTeamScore < formData.opponentScore) result = 'Derrota';

    const matchData: Match = {
      id: editingId || Date.now().toString(),
      opponent: formData.opponent,
      opponentLogo: formData.opponentLogo,
      myTeamLogo: crest || '', 
      date: formData.date,
      time: formData.time,
      venue: formData.venue,
      myTeamScore: formData.myTeamScore,
      opponentScore: formData.opponentScore,
      result,
      squad: formData.squad,
      performances: formData.performances
    };

    if (modalMode === 'add') {
      setMatches(prev => [matchData, ...prev]);
    } else {
      setMatches(prev => prev.map(m => m.id === editingId ? matchData : m));
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    // A confirmação foi removida para garantir a execução.
    setMatches(prev => prev.filter(m => m.id !== id));
    if (selectedMatch?.id === id) setIsReportOpen(false);
    if (editingId === id) setIsModalOpen(false);
  };

  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutes = ['00', '15', '30', '45'];
  const playableMinutes = Array.from({ length: 19 }, (_, i) => (i * 5));

  return (
    <div className="space-y-4 lg:space-y-6 animate-in slide-in-from-right-4 duration-500 pb-8 text-white">
      <div className="bg-black p-4 lg:p-6 rounded-2xl shadow-sm border border-zinc-800 flex items-center justify-between">
        <div>
          <h3 className="text-base lg:text-lg font-bold text-white">Calendário de Partidas</h3>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Histórico de jogos e resultados oficiais</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-[var(--primary)] text-[var(--primary-text)] px-5 py-2.5 rounded-xl text-sm font-bold shadow-md active:scale-95 transition-transform"
        >
          + Novo Jogo
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {matches.map((match) => (
          <div key={match.id} className="bg-black rounded-3xl p-4 lg:p-6 shadow-sm border border-zinc-800 space-y-4 relative group hover:border-[var(--primary)]/20 transition-colors">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                {new Date(match.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })} • {match.time}
              </span>
              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${match.venue === 'Casa' ? 'bg-[var(--primary-light)] text-[var(--primary-text-alt)]' : 'bg-zinc-800 text-zinc-300'}`}>
                {match.venue}
              </span>
            </div>

            <div className="flex items-center justify-between px-2">
              <div className="flex flex-col items-center gap-2 w-24">
                <div className="w-14 h-14 bg-[var(--primary-light)] rounded-2xl flex items-center justify-center border border-[var(--primary)]/20 overflow-hidden shadow-inner">
                  {crest ? (
                    <img src={crest} className="w-full h-full object-contain" alt="Logo Meu Time" />
                  ) : (
                    <span className="text-[var(--primary-text-alt)] font-black text-lg">{teamName.substring(0,2).toUpperCase()}</span>
                  )}
                </div>
                <span className="text-[10px] font-black text-white truncate w-full text-center uppercase tracking-tight">{teamName}</span>
              </div>

              <div className="flex flex-col items-center flex-1">
                 <div className="flex items-center gap-4">
                    <span className="text-4xl font-black text-white leading-none">{match.myTeamScore}</span>
                    <span className="text-zinc-800 font-black text-xl italic">x</span>
                    <span className="text-4xl font-black text-white leading-none">{match.opponentScore}</span>
                 </div>
                 <div className={`mt-2 px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${
                   match.result === 'Vitória' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 
                   match.result === 'Derrota' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 
                   'bg-zinc-500/10 border-zinc-500/20 text-zinc-400'
                 }`}>{match.result}</div>
              </div>

              <div className="flex flex-col items-center gap-2 w-24">
                <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center border border-zinc-700 overflow-hidden shadow-inner">
                  {match.opponentLogo ? (
                    <img src={match.opponentLogo} className="w-full h-full object-contain" alt={match.opponent} />
                  ) : (
                    <span className="text-zinc-500 font-black text-lg">{match.opponent.charAt(0)}</span>
                  )}
                </div>
                <span className="text-[10px] font-black text-white truncate w-full text-center uppercase tracking-tight">{match.opponent}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
              <div className="flex -space-x-2 overflow-hidden">
                {match.squad.slice(0, 4).map(pid => {
                  const p = players.find(player => player.id === pid);
                  return p ? (
                    <img key={pid} src={p.photo} className="w-7 h-7 rounded-full border-2 border-black object-cover shadow-sm" title={p.name} />
                  ) : null;
                })}
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => openReport(match)}
                  className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors"
                >
                  Relatório
                </button>
                <button 
                  onClick={() => openEditModal(match)}
                  className="p-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg transition-colors text-xs"
                  title="Editar Jogo"
                >
                  ✏️
                </button>
                <button 
                  onClick={(e) => handleDelete(match.id, e)} 
                  className="p-2 bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-500 rounded-lg transition-colors text-xs"
                  title="Excluir Jogo"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Relatório */}
      {isReportOpen && selectedMatch && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-black w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-zinc-800">
            <div className="p-6 bg-zinc-900/50 border-b border-zinc-800 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black text-white">Relatório Técnico</h3>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                  {new Date(selectedMatch.date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })} • {selectedMatch.time}
                </p>
              </div>
              <button onClick={() => setIsReportOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-8 custom-scrollbar">
               <div className="flex items-center justify-around py-8 rounded-3xl bg-zinc-900/50 border border-zinc-800">
                  <div className="text-center w-28">
                    {crest ? (
                        <img src={crest} className="w-20 h-20 mx-auto object-contain mb-2" />
                    ) : (
                        <div className="w-20 h-20 mx-auto bg-[var(--primary-light)] rounded-2xl flex items-center justify-center text-[var(--primary-text-alt)] font-black text-2xl mb-2">
                            {teamName.substring(0,2).toUpperCase()}
                        </div>
                    )}
                    <p className="text-[10px] font-black uppercase text-white">{teamName}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-5xl font-black text-white">{selectedMatch.myTeamScore} - {selectedMatch.opponentScore}</p>
                    <p className="text-[9px] font-black uppercase text-zinc-400 mt-2 tracking-widest">{selectedMatch.result}</p>
                  </div>
                  <div className="text-center w-28">
                    <img src={selectedMatch.opponentLogo || 'https://via.placeholder.com/100'} className="w-20 h-20 mx-auto object-contain mb-2" />
                    <p className="text-[10px] font-black uppercase text-white">{selectedMatch.opponent}</p>
                  </div>
               </div>

               <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2 mb-4">
                    <span className="w-4 h-4 bg-[var(--primary-light)] text-[var(--primary-text-alt)] rounded flex items-center justify-center text-[8px]">✓</span> 
                    Desempenho dos Atletas ({selectedMatch.performances?.length || 0})
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-zinc-800">
                          <th className="p-3 text-[9px] font-black uppercase text-zinc-500">Atleta</th>
                          <th className="p-3 text-center text-[9px] font-black uppercase text-zinc-500">Gols</th>
                          <th className="p-3 text-center text-[9px] font-black uppercase text-zinc-500">Assist.</th>
                          <th className="p-3 text-center text-[9px] font-black uppercase text-zinc-500">C. AM</th>
                          <th className="p-3 text-center text-[9px] font-black uppercase text-zinc-500">C. VM</th>
                          <th className="p-3 text-center text-[9px] font-black uppercase text-zinc-500">Minutos</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedMatch.performances?.map(perf => {
                          const player = players.find(p => p.id === perf.playerId);
                          if (!player) return null;
                          return (
                            <tr key={perf.playerId} className="border-b border-zinc-800 last:border-0">
                              <td className="p-3">
                                <div className="flex items-center gap-3">
                                  <img src={player.photo} className="w-8 h-8 rounded-lg object-cover"/>
                                  <span className="text-xs font-bold text-white">{player.name}</span>
                                </div>
                              </td>
                              <td className="p-3 text-center font-black text-sm">{perf.goals}</td>
                              <td className="p-3 text-center font-black text-sm">{perf.assists}</td>
                              <td className="p-3 text-center font-black text-sm text-amber-400">{perf.yellowCards}</td>
                              <td className="p-3 text-center font-black text-sm text-red-500">{perf.redCards}</td>
                              <td className="p-3 text-center font-black text-sm text-zinc-400">{perf.minutes}'</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
               </div>
            </div>
            <div className="p-6 bg-zinc-900/50 border-t border-zinc-800 flex justify-end gap-3">
               <button onClick={() => handleExportMatchReportPDF(selectedMatch)} className="px-6 py-3 bg-zinc-800 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-zinc-700 transition-colors">Exportar PDF</button>
               <button onClick={() => setIsReportOpen(false)} className="px-6 py-3 bg-[var(--primary)] text-[var(--primary-text)] rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-[var(--primary)]/20 hover:bg-[var(--primary-hover)] transition-colors">Fechar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Edição/Adição */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end lg:items-center justify-center p-0 lg:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-black w-full max-w-4xl rounded-t-3xl lg:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 lg:zoom-in-95 duration-300 border border-zinc-800">
            <div className="p-6 lg:p-8 max-h-[90vh] overflow-y-auto custom-scrollbar text-white">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">{modalMode === 'add' ? 'Lançar Nova Partida' : 'Editar Dados da Partida'}</h3>
                  <p className="text-xs text-zinc-400 font-medium italic">Gestão técnica de resultados MyTeam</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors">✕</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-[var(--primary-light)]/5 p-5 rounded-3xl border border-[var(--primary)]/20 space-y-4">
                    <label className="block text-[10px] font-black text-[var(--primary-text-alt)] uppercase tracking-widest">{teamName}</label>
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-zinc-800 rounded-2xl border border-[var(--primary)]/20 flex items-center justify-center overflow-hidden shadow-sm">
                        {crest ? <img src={crest} className="w-full h-full object-contain" /> : <span className="text-[var(--primary-text-alt)] font-black text-xl">{teamName.substring(0,2).toUpperCase()}</span>}
                      </div>
                      <div className="flex-1">
                        <label className="block text-[9px] font-bold text-[var(--primary-text-alt)]/40 uppercase mb-1">Gols</label>
                        <input type="number" min="0" required className="w-full bg-zinc-800 border border-[var(--primary)]/20 rounded-xl px-4 py-3 text-lg font-black focus:ring-2 focus:ring-[var(--primary)] outline-none" value={formData.myTeamScore} onChange={(e) => setFormData({...formData, myTeamScore: parseInt(e.target.value) || 0})} />
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-900 p-5 rounded-3xl border border-zinc-800 space-y-4">
                    <label className="block text-[10px] font-black text-zinc-300 uppercase tracking-widest">Time Adversário</label>
                    <div className="flex items-center gap-4">
                      <div onClick={() => oppLogoRef.current?.click()} className="w-16 h-16 bg-zinc-800 rounded-2xl border-2 border-dashed border-zinc-700 flex items-center justify-center cursor-pointer hover:border-zinc-600 overflow-hidden shadow-sm">
                        {formData.opponentLogo ? <img src={formData.opponentLogo} className="w-full h-full object-contain" /> : <span className="text-xl">🏁</span>}
                        <input type="file" hidden ref={oppLogoRef} accept="image/*" onChange={handleLogoUpload} />
                      </div>
                      <div className="flex-1">
                         <input type="text" required placeholder="Nome do Time" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2 text-sm font-bold focus:ring-2 focus:ring-zinc-600 outline-none mb-2" value={formData.opponent} onChange={(e) => setFormData({...formData, opponent: e.target.value})} />
                         <input type="number" min="0" required placeholder="Gols" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2 text-lg font-black focus:ring-2 focus:ring-zinc-600 outline-none" value={formData.opponentScore} onChange={(e) => setFormData({...formData, opponentScore: parseInt(e.target.value) || 0})} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Data</label>
                    <input type="date" required className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-[var(--primary)] outline-none" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Horário</label>
                    <div className="flex gap-2">
                        <select className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold outline-none" value={formData.time.split(':')[0]} onChange={(e) => handleTimeChange('hour', e.target.value)}>
                            {hours.map(h => <option key={h} value={h}>{h}h</option>)}
                        </select>
                        <select className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold outline-none" value={formData.time.split(':')[1]} onChange={(e) => handleTimeChange('minute', e.target.value)}>
                            {minutes.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Local</label>
                    <select className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold outline-none" value={formData.venue} onChange={(e) => setFormData({...formData, venue: e.target.value as 'Casa' | 'Fora'})}>
                      <option value="Casa">Casa</option>
                      <option value="Fora">Fora</option>
                    </select>
                  </div>
                </div>

                {/* Seção Relacionados */}
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Relacionados ({formData.squad.length})</label>
                        <p className="text-[9px] text-[var(--primary)] font-black uppercase tracking-wider">Clique nos atletas para convocar</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-zinc-900 rounded-3xl border border-zinc-800 max-h-[200px] overflow-y-auto custom-scrollbar">
                        {players.map(player => {
                            const isSelected = formData.squad.includes(player.id);
                            return (
                                <button
                                    key={player.id}
                                    type="button"
                                    onClick={() => togglePlayerInSquad(player.id)}
                                    className={`flex items-center gap-3 p-2 rounded-2xl border transition-all text-left ${
                                        isSelected 
                                            ? 'bg-[var(--primary)] border-[var(--primary)] shadow-lg shadow-[var(--primary)]/20' 
                                            : 'bg-black border-zinc-800 hover:border-zinc-700'
                                    }`}
                                >
                                    <div className="relative flex-shrink-0">
                                        <img src={player.photo} className={`w-8 h-8 rounded-lg object-cover border ${isSelected ? 'border-white/50' : 'border-zinc-800'}`} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className={`text-[10px] font-black truncate uppercase tracking-tight leading-tight ${isSelected ? 'text-[var(--primary-text)]' : 'text-white'}`}>
                                            {player.name.split(' ')[0]}
                                        </p>
                                        <p className={`text-[8px] font-bold uppercase ${isSelected ? 'text-white/60' : 'text-zinc-400'}`}>
                                            {player.position}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Desempenho Detalhado por Jogador Selecionado */}
                    {formData.squad.length > 0 && (
                      <div className="space-y-4">
                        <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Estatísticas Individuais da Partida</label>
                        <div className="space-y-3 bg-black border border-zinc-800 rounded-3xl p-4 lg:p-6 shadow-sm overflow-x-auto">
                          <table className="w-full min-w-[700px]">
                            <thead>
                              <tr className="border-b border-zinc-800">
                                <th className="text-left text-[9px] font-black uppercase text-zinc-500 py-2">Atleta</th>
                                <th className="text-center text-[9px] font-black uppercase text-zinc-500 px-1">Gols</th>
                                <th className="text-center text-[9px] font-black uppercase text-zinc-500 px-1">Assis.</th>
                                <th className="text-center text-[9px] font-black uppercase text-zinc-500 px-1">Defes.</th>
                                <th className="text-center text-[9px] font-black uppercase text-zinc-500 px-1">Pênalti</th>
                                <th className="text-center text-[9px] font-black uppercase text-zinc-500 px-1">C. AM</th>
                                <th className="text-center text-[9px] font-black uppercase text-zinc-500 px-1">C. VM</th>
                                <th className="text-center text-[9px] font-black uppercase text-zinc-500 px-1">Mins.</th>
                              </tr>
                            </thead>
                            <tbody>
                              {formData.squad.map(pid => {
                                const p = players.find(pl => pl.id === pid);
                                const perf = formData.performances.find(pf => pf.playerId === pid);
                                if (!p || !perf) return null;
                                return (
                                  <tr key={pid} className="border-b border-zinc-800 last:border-0">
                                    <td className="py-3 flex items-center gap-2">
                                      <img src={p.photo} className="w-6 h-6 rounded-md object-cover" />
                                      <div className="min-w-0">
                                        <p className="text-[10px] font-black text-white uppercase leading-none">{p.name.split(' ')[0]}</p>
                                        <p className="text-[8px] font-bold text-zinc-400 uppercase">{p.position}</p>
                                      </div>
                                    </td>
                                    <td className="text-center px-1">
                                      <input type="number" min="0" className="w-10 bg-zinc-800 border border-zinc-700 rounded-lg py-1 text-center text-[10px] font-black" value={perf.goals} onChange={(e) => updatePerformance(pid, 'goals', parseInt(e.target.value) || 0)} />
                                    </td>
                                    <td className="text-center px-1">
                                      <input type="number" min="0" className="w-10 bg-zinc-800 border border-zinc-700 rounded-lg py-1 text-center text-[10px] font-black" value={perf.assists} onChange={(e) => updatePerformance(pid, 'assists', parseInt(e.target.value) || 0)} />
                                    </td>
                                    <td className="text-center px-1">
                                      <input type="number" min="0" disabled={p.position !== PlayerPosition.GK} className={`w-10 border rounded-lg py-1 text-center text-[10px] font-black ${p.position === PlayerPosition.GK ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-900/20 border-transparent opacity-20'}`} value={perf.saves || 0} onChange={(e) => updatePerformance(pid, 'saves', parseInt(e.target.value) || 0)} />
                                    </td>
                                    <td className="text-center px-1">
                                      <input type="number" min="0" disabled={p.position !== PlayerPosition.GK} className={`w-10 border rounded-lg py-1 text-center text-[10px] font-black ${p.position === PlayerPosition.GK ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-900/20 border-transparent opacity-20'}`} value={perf.penalties || 0} onChange={(e) => updatePerformance(pid, 'penalties', parseInt(e.target.value) || 0)} />
                                    </td>
                                    <td className="text-center px-1">
                                      <input type="number" min="0" max="2" className="w-10 bg-zinc-800 border border-zinc-700 rounded-lg py-1 text-center text-[10px] font-black text-amber-500" value={perf.yellowCards} onChange={(e) => updatePerformance(pid, 'yellowCards', parseInt(e.target.value) || 0)} />
                                    </td>
                                    <td className="text-center px-1">
                                      <input type="number" min="0" max="1" className="w-10 bg-zinc-800 border border-zinc-700 rounded-lg py-1 text-center text-[10px] font-black text-red-500" value={perf.redCards} onChange={(e) => updatePerformance(pid, 'redCards', parseInt(e.target.value) || 0)} />
                                    </td>
                                    <td className="text-center px-1">
                                      <select className="w-16 bg-zinc-800 border border-zinc-700 rounded-lg py-1 text-center text-[10px] font-black" value={perf.minutes} onChange={(e) => updatePerformance(pid, 'minutes', parseInt(e.target.value) || 0)}>
                                        {playableMinutes.map(min => <option key={min} value={min}>{min}'</option>)}
                                      </select>
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                </div>

                <div className="pt-4 flex flex-col gap-3">
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-zinc-800 text-zinc-300 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-zinc-700 transition-colors">Cancelar</button>
                    <button type="submit" className="flex-1 py-4 bg-[var(--primary)] text-[var(--primary-text)] rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-[var(--primary)]/20 active:scale-95 transition-all">
                      {modalMode === 'add' ? 'Salvar Partida' : 'Salvar Alterações'}
                    </button>
                  </div>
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

export default Schedule;
