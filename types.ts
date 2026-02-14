
export enum PlayerPosition {
  GK = 'Goleiro',
  ZAG = 'Zagueiro',
  LAT = 'Lateral',
  VOL = 'Volante',
  MID = 'Meio-campo',
  PON = 'Ponta',
  FWD = 'Atacante'
}

export interface Player {
  id: string;
  name: string;
  number: number;
  position: PlayerPosition;
  stats: {
    goals: number;
    assists: number;
    matches: number;
    rating: number;
    yellowCards: number;
    redCards: number;
    saves?: number; // Específico para Goleiros
    penalties?: number; // Específico para Goleiros
  };
  photo: string;
  bio?: string;
}

export interface MatchPlayerPerformance {
  playerId: string;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  minutes: number;
  saves?: number;
  penalties?: number;
}

export interface Match {
  id: string;
  opponent: string;
  opponentLogo: string;
  myTeamLogo: string;
  date: string;
  time: string;
  venue: 'Casa' | 'Fora';
  result?: 'Vitória' | 'Derrota' | 'Empate' | 'Agendado';
  myTeamScore: number;
  opponentScore: number;
  squad: string[]; // IDs dos jogadores relacionados
  performances?: MatchPlayerPerformance[]; // Dados detalhados de cada jogador na partida
}

export interface DashboardStats {
  totalGoals: number;
  avgPossession: number;
  winRate: number;
  cleanSheets: number;
}

export interface FinanceData {
  month: string;
  revenue: number;
  expenses: number;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'receita' | 'despesa';
  category: string;
  date: string;
}

export interface Director {
  id: string;
  name: string;
  role: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  condition: 'Novo' | 'Bom' | 'Desgastado';
}