
import React, { useState, useMemo } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Players from './components/Players';
import Schedule from './components/Schedule';
import Tactics from './components/Tactics';
import Finances from './components/Finances';
import Board from './components/Board';
import { INITIAL_PLAYERS, INITIAL_MATCHES } from './constants';
import { Player, Match, PlayerPosition } from './types';
import { ThemeProvider } from './contexts/ThemeContext';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [playersBase, setPlayersBase] = useState<Player[]>(INITIAL_PLAYERS);
  const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);

  // Dados Institucionais do Clube (Fonte da Verdade)
  const [teamName, setTeamName] = useState('MyTeam Football Club');
  const [crest, setCrest] = useState<string | null>(null);
  const [foundationDate, setFoundationDate] = useState('2024-01-01');

  // Calcula estatísticas dinamicamente com base nas partidas
  const playersWithStats = useMemo(() => {
    return playersBase.map(player => {
      const stats = {
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        matches: 0,
        rating: 0,
        saves: 0,
        penalties: 0
      };

      matches.forEach(match => {
        if (match.squad.includes(player.id)) {
          stats.matches++;
          const perf = match.performances?.find(p => p.playerId === player.id);
          if (perf) {
            stats.goals += perf.goals || 0;
            stats.assists += perf.assists || 0;
            stats.yellowCards += perf.yellowCards || 0;
            stats.redCards += perf.redCards || 0;
            if (player.position === PlayerPosition.GK) {
              stats.saves += perf.saves || 0;
              stats.penalties += perf.penalties || 0;
            }
          }
        }
      });

      return {
        ...player,
        stats: {
          ...stats,
          rating: stats.matches > 0 ? 7.0 : 0 // Placeholder para rating simplificado
        }
      };
    });
  }, [playersBase, matches]);

  const handleDeletePlayer = (playerId: string) => {
    setPlayersBase(prev => prev.filter(p => p.id !== playerId));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard players={playersWithStats} matches={matches} teamName={teamName} crest={crest} />;
      case 'board':
        return (
          <Board 
            teamName={teamName} 
            setTeamName={setTeamName} 
            crest={crest} 
            setCrest={setCrest} 
            foundationDate={foundationDate} 
            setFoundationDate={setFoundationDate} 
          />
        );
      case 'players':
        return <Players players={playersWithStats} setPlayers={setPlayersBase} onDeletePlayer={handleDeletePlayer} />;
      case 'matches':
        return (
          <Schedule 
            matches={matches} 
            setMatches={setMatches} 
            players={playersWithStats} 
            teamName={teamName} 
            crest={crest} 
          />
        );
      case 'tactics':
        return <Tactics players={playersWithStats} />;
      case 'finances':
        return <Finances />;
      default:
        return <Dashboard players={playersWithStats} matches={matches} teamName={teamName} crest={crest} />;
    }
  };

  return (
    <ThemeProvider>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderContent()}
      </Layout>
    </ThemeProvider>
  );
};

export default App;