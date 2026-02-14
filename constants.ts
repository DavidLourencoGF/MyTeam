
import { Player, Match, PlayerPosition, Transaction, Director, InventoryItem } from './types';

export const INITIAL_PLAYERS: Player[] = [
    { id: '1', name: 'Alexandre Souza', number: 1, position: PlayerPosition.GK, photo: 'https://picsum.photos/seed/player1/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0, saves: 0, penalties: 0 } },
    { id: '2', name: 'Bruno Alves', number: 4, position: PlayerPosition.ZAG, photo: 'https://picsum.photos/seed/player2/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '3', name: 'Carlos Eduardo', number: 2, position: PlayerPosition.LAT, photo: 'https://picsum.photos/seed/player3/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '4', name: 'Daniel Pereira', number: 5, position: PlayerPosition.VOL, photo: 'https://picsum.photos/seed/player4/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '5', name: 'Eduardo Vargas', number: 10, position: PlayerPosition.MID, photo: 'https://picsum.photos/seed/player5/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '6', name: 'Felipe Melo', number: 8, position: PlayerPosition.MID, photo: 'https://picsum.photos/seed/player6/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '7', name: 'Gabriel Jesus', number: 9, position: PlayerPosition.FWD, photo: 'https://picsum.photos/seed/player7/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '8', name: 'Heitor Martins', number: 11, position: PlayerPosition.PON, photo: 'https://picsum.photos/seed/player8/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '9', name: 'Igor Gomes', number: 7, position: PlayerPosition.PON, photo: 'https://picsum.photos/seed/player9/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '10', name: 'João Victor', number: 3, position: PlayerPosition.ZAG, photo: 'https://picsum.photos/seed/player10/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
    { id: '11', name: 'Kevin Lopes', number: 6, position: PlayerPosition.LAT, photo: 'https://picsum.photos/seed/player11/200', stats: { goals: 0, assists: 0, matches: 0, rating: 0, yellowCards: 0, redCards: 0 } },
];

export const INITIAL_MATCHES: Match[] = [
    { id: '1', opponent: 'Flamengo', opponentLogo: 'https://picsum.photos/seed/flamengo/100', myTeamLogo: '', date: '2024-07-20', time: '16:00', venue: 'Casa', result: 'Vitória', myTeamScore: 2, opponentScore: 1, squad: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], performances: [{playerId: '7', goals: 2, assists: 0, yellowCards: 0, redCards: 0, minutes: 90}] },
    { id: '2', opponent: 'Palmeiras', opponentLogo: 'https://picsum.photos/seed/palmeiras/100', myTeamLogo: '', date: '2024-07-27', time: '19:00', venue: 'Fora', result: 'Derrota', myTeamScore: 0, opponentScore: 3, squad: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'] },
    { id: '3', opponent: 'Corinthians', opponentLogo: 'https://picsum.photos/seed/corinthians/100', myTeamLogo: '', date: '2024-08-03', time: '16:00', venue: 'Casa', result: 'Empate', myTeamScore: 1, opponentScore: 1, squad: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], performances: [{playerId: '5', goals: 1, assists: 0, yellowCards: 1, redCards: 0, minutes: 90}]  },
    { id: '4', opponent: 'São Paulo', opponentLogo: 'https://picsum.photos/seed/saopaulo/100', myTeamLogo: '', date: '2024-08-10', time: '21:00', venue: 'Fora', result: 'Agendado', myTeamScore: 0, opponentScore: 0, squad: [] },
];

export const RECENT_TRANSACTIONS: Transaction[] = [
  { id: '1', description: 'Patrocínio Master', amount: 50000, type: 'receita', category: 'Patrocínio', date: '2024-07-01' },
  { id: '2', description: 'Pagamento Salários', amount: 25000, type: 'despesa', category: 'Pessoal', date: '2024-07-05' },
  { id: '3', description: 'Venda de Ingressos', amount: 12000, type: 'receita', category: 'Bilheteria', date: '2024-07-20' },
  { id: '4', description: 'Material Esportivo', amount: 3500, type: 'despesa', category: 'Operacional', date: '2024-07-15' },
];

export const INITIAL_DIRECTORS: Director[] = [
  { id: '1', name: 'Roberto Silva', role: 'Presidente' },
  { id: '2', name: 'Carla Mendes', role: 'Diretora Financeira' }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: '1', name: 'Bolas Oficiais', quantity: 24, condition: 'Bom' },
  { id: '2', name: 'Coletes de Treino', quantity: 50, condition: 'Novo' },
  { id: '3', name: 'Cones de Demarcação', quantity: 30, condition: 'Bom' }
];