
import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Player, Match } from '../types';

interface DashboardProps {
  players: Player[];
  matches: Match[];
  teamName: string;
  crest: string | null;
}

type ViewInterval = 'semanal' | 'mensal' | 'anual';

const StatCard = ({ title, value, subValue, icon, color }: { title: string, value: string, subValue?: string, icon: string, color: string }) => (
  <div className="bg-black p-4 lg:p-6 rounded-2xl shadow-sm border border-zinc-800 flex flex-col justify-between h-full text-white">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-2 lg:p-3 rounded-xl ${color} bg-opacity-10 text-lg lg:text-xl`}>{icon}</div>
    </div>
    <div>
      <p className="text-zinc-400 text-[10px] lg:text-xs font-black uppercase tracking-widest mb-1">{title}</p>
      <h3 className="text-xl lg:text-2xl font-black text-white leading-tight">{value}</h3>
      {subValue && <p className="text-[10px] text-zinc-500 font-bold mt-1 truncate">{subValue}</p>}
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ players, matches, teamName, crest }) => {
  const [viewInterval, setViewInterval] = useState<ViewInterval>('semanal');

  const today = React.useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const nextMatch = React.useMemo(() => {
    return matches
      .filter(m => new Date(m.date) >= today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
  }, [matches, today]);

  const stats = React.useMemo(() => {
    const pastMatches = matches.filter(m => new Date(m.date) < today);
    const totalGoals = pastMatches.reduce((sum, m) => sum + (m.myTeamScore || 0), 0);
    const playedMatchesCount = pastMatches.length;
    const wins = pastMatches.filter(m => m.result === 'Vitória').length;
    const draws = pastMatches.filter(m => m.result === 'Empate').length;
    const winRate = playedMatchesCount > 0 ? Math.round(((wins * 3 + draws) / (playedMatchesCount * 3)) * 100) : 0;
    const topScorer = [...players].sort((a, b) => b.stats.goals - a.stats.goals)[0];
    const topAssister = [...players].sort((a, b) => b.stats.assists - a.stats.assists)[0];
    const sequence = pastMatches.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5).map(m => {
        if (m.result === 'Vitória') return { label: 'V', color: 'bg-emerald-500' };
        if (m.result === 'Empate') return { label: 'E', color: 'bg-slate-400' };
        return { label: 'D', color: 'bg-red-500' };
      });
    return { totalGoals, winRate, topScorer, topAssister, sequence, playedMatchesCount };
  }, [matches, players, today]);

  const chartData = React.useMemo(() => {
    const pastMatches = matches.filter(m => new Date(m.date) < today).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    if (pastMatches.length === 0) return [];
    const dataMap: { [key: string]: { scored: number, conceded: number, sortKey: number } } = {};
    pastMatches.forEach(match => {
      const matchDate = new Date(match.date);
      let label = "";
      let sortKey = 0;
      if (viewInterval === 'semanal') {
        const startOfWeek = new Date(matchDate);
        startOfWeek.setDate(matchDate.getDate() - matchDate.getDay());
        label = startOfWeek.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
        sortKey = startOfWeek.getTime();
      } else if (viewInterval === 'mensal') {
        label = matchDate.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
        const firstOfMonth = new Date(matchDate.getFullYear(), matchDate.getMonth(), 1);
        sortKey = firstOfMonth.getTime();
      } else if (viewInterval === 'anual') {
        label = matchDate.getFullYear().toString();
        sortKey = new Date(matchDate.getFullYear(), 0, 1).getTime();
      }
      if (!dataMap[label]) dataMap[label] = { scored: 0, conceded: 0, sortKey };
      dataMap[label].scored += match.myTeamScore || 0;
      dataMap[label].conceded += match.opponentScore || 0;
    });
    return Object.entries(dataMap).sort((a, b) => a[1].sortKey - b[1].sortKey).map(([name, data]) => ({ name, scored: data.scored, conceded: data.conceded }));
  }, [matches, today, viewInterval]);

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-500 pb-4 text-zinc-200">
      <div className="bg-black p-5 lg:p-6 rounded-3xl shadow-sm border border-zinc-800 overflow-hidden relative">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-sm font-black text-[var(--primary)] uppercase tracking-widest">Próxima Partida</h3>
            <p className="text-xs text-zinc-400 font-bold">Prepare o elenco para o próximo desafio</p>
          </div>
          
          {nextMatch ? (
            <div className="flex-1 bg-zinc-900 rounded-2xl p-4 lg:p-6 flex items-center justify-between border border-zinc-800 group">
              <div className="flex flex-col items-center gap-2 w-20 lg:w-24">
                <div className="w-12 h-12 lg:w-14 lg:h-14 bg-[var(--primary-light)] rounded-xl flex items-center justify-center p-2 border border-[var(--primary)]/20">
                  {crest ? (
                    <img src={crest} className="w-full h-full object-contain" alt="" />
                  ) : (
                    <span className="text-[var(--primary-text-alt)] font-black text-lg">{teamName.substring(0,2).toUpperCase()}</span>
                  )}
                </div>
                <span className="text-[10px] font-black text-white text-center uppercase truncate w-full">{teamName}</span>
              </div>
              <div className="flex flex-col items-center flex-1 px-4">
                <span className="text-xs font-black text-zinc-500">vs</span>
                <span className="text-[10px] font-black text-white">
                    {new Date(nextMatch.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                </span>
              </div>
              <div className="flex flex-col items-center gap-2 w-20 lg:w-24">
                <div className="w-12 h-12 lg:w-14 lg:h-14 bg-zinc-800 rounded-xl flex items-center justify-center p-2 border border-zinc-700 shadow-sm">
                  {nextMatch.opponentLogo ? <img src={nextMatch.opponentLogo} className="w-full h-full object-contain" alt="" /> : <span className="text-zinc-400 font-black text-lg">{nextMatch.opponent.charAt(0)}</span>}
                </div>
                <span className="text-[10px] font-black text-white text-center uppercase truncate w-full">{nextMatch.opponent}</span>
              </div>
            </div>
          ) : (
            <div className="flex-1 bg-zinc-900 rounded-2xl p-6 flex items-center justify-center border border-dashed border-zinc-800 text-zinc-500 font-bold uppercase tracking-widest italic text-xs">Nenhuma partida agendada</div>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6">
        <StatCard title="Gols Marcados" value={stats.totalGoals.toString()} subValue={`${stats.playedMatchesCount} jogos realizados`} icon="🥅" color="bg-[var(--primary)] text-[var(--primary)]" />
        <StatCard title="Aproveitamento" value={`${stats.winRate}%`} subValue="Baseado em vitórias e empates" icon="🏆" color="bg-blue-500 text-blue-400" />
        <StatCard title="Artilheiro" value={stats.topScorer?.stats.goals > 0 ? stats.topScorer.name.split(' ')[0] : '-'} subValue={stats.topScorer?.stats.goals > 0 ? `${stats.topScorer.stats.goals} Gols` : 'Sem gols'} icon="🎯" color="bg-amber-500 text-amber-400" />
        <StatCard title="Top Assistência" value={stats.topAssister?.stats.assists > 0 ? stats.topAssister.name.split(' ')[0] : '-'} subValue={stats.topAssister?.stats.assists > 0 ? `${stats.topAssister.stats.assists} Assis.` : 'Sem assist.'} icon="👟" color="bg-purple-500 text-purple-400" />
      </div>
    </div>
  );
};

export default Dashboard;