
import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { RECENT_TRANSACTIONS } from '../constants';
import { Transaction } from '../types';

const Finances: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(RECENT_TRANSACTIONS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'receita' | 'despesa'>('receita');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'mensal' | 'anual'>('mensal');
  const [isExporting, setIsExporting] = useState(false);
  
  // Estados de consulta temporal
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const yearsSet = new Set([currentYear - 1, currentYear, currentYear + 1]);
    transactions.forEach(t => yearsSet.add(new Date(t.date + 'T00:00:00').getFullYear()));
    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [transactions]);

  // 1. Cálculos de Totais baseados no período SELECIONADO
  const stats = useMemo(() => {
    const filtered = transactions.filter(t => {
      const tDate = new Date(t.date + 'T00:00:00');
      const sameYear = tDate.getFullYear() === selectedYear;
      const sameMonth = tDate.getMonth() === selectedMonth;
      
      return viewMode === 'anual' ? sameYear : (sameYear && sameMonth);
    });

    const revenue = filtered.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
    const expenses = filtered.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);

    return {
      revenue,
      expenses,
      balance: revenue - expenses,
      periodLabel: viewMode === 'mensal' ? `${months[selectedMonth]} de ${selectedYear}` : `Ano de ${selectedYear}`
    };
  }, [transactions, viewMode, selectedMonth, selectedYear]);

  // 2. Transações Filtradas para o Extrato
  const filteredTransactionsList = useMemo(() => {
    return transactions.filter(t => {
      const tDate = new Date(t.date + 'T00:00:00');
      return tDate.getFullYear() === selectedYear && tDate.getMonth() === selectedMonth;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, selectedMonth, selectedYear]);

  // 3. Lógica Dinâmica para o Gráfico (Ano Corrente selecionado)
  const chartData = useMemo(() => {
    if (viewMode === 'mensal') {
      const shortMonths = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const data = shortMonths.map((m, idx) => ({
        label: m,
        receitas: 0,
        despesas: 0,
      }));

      transactions.forEach(t => {
        const d = new Date(t.date + 'T00:00:00');
        if (d.getFullYear() === selectedYear) {
          const mIdx = d.getMonth();
          if (t.type === 'receita') data[mIdx].receitas += t.amount;
          else data[mIdx].despesas += t.amount;
        }
      });
      return data;
    } else {
      const yearMap: Record<string, { receitas: number, despesas: number }> = {};
      
      transactions.forEach(t => {
        const year = new Date(t.date + 'T00:00:00').getFullYear().toString();
        if (!yearMap[year]) yearMap[year] = { receitas: 0, despesas: 0 };
        if (t.type === 'receita') yearMap[year].receitas += t.amount;
        else yearMap[year].despesas += t.amount;
      });
      
      return Object.entries(yearMap)
        .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
        .map(([year, values]) => ({
          label: year,
          receitas: values.receitas,
          despesas: values.despesas
        }));
    }
  }, [transactions, viewMode, selectedYear]);

  // Exportar PDF
  const handleExportPDF = () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
      
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('MyTeam - Relatório Financeiro', 14, 22);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100);
      doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-BR')}`, 14, 30);
      doc.text(`Período: ${stats.periodLabel}`, 14, 35);
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0);
      doc.text('Resumo de Caixa', 14, 50);
      
      autoTable(doc, {
        startY: 55,
        head: [['Receita Total', 'Despesa Total', 'Saldo em Conta']],
        body: [[
          `R$ ${stats.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          `R$ ${stats.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          `R$ ${stats.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
        ]],
        theme: 'grid',
        headStyles: { fillColor: primaryColor },
      });

      const tableData = filteredTransactionsList.map(t => [
        new Date(t.date + 'T00:00:00').toLocaleDateString('pt-BR'),
        t.description,
        t.category,
        t.type === 'receita' ? 'Receita' : 'Despesa',
        `R$ ${t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
      ]);

      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 15,
        head: [['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [30, 41, 59] },
      });

      doc.save(`relatorio-myteam-${selectedMonth + 1}-${selectedYear}.pdf`);
    } catch (error) {
      console.error(error);
      alert('Erro ao gerar PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const openModal = (type: 'receita' | 'despesa', transaction?: Transaction) => {
    setModalType(type);
    if (transaction) {
      setEditingId(transaction.id);
      setFormData({
        description: transaction.description,
        amount: transaction.amount.toString(),
        category: transaction.category,
        date: transaction.date
      });
    } else {
      setEditingId(null);
      setFormData({
        description: '',
        amount: '',
        category: '',
        date: new Date().toISOString().split('T')[0]
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const transactionData: Transaction = {
      id: editingId || Date.now().toString(),
      description: formData.description,
      amount: parseFloat(formData.amount) || 0,
      type: modalType,
      category: formData.category,
      date: formData.date
    };

    if (editingId) {
      setTransactions(prev => prev.map(t => t.id === editingId ? transactionData : t));
    } else {
      setTransactions(prev => [transactionData, ...prev]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8 text-white">
      {/* Header Financeiro */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-black p-4 lg:p-6 rounded-3xl border border-zinc-800 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-white">Gestão Financeira</h3>
          <p className="text-xs text-zinc-400 font-medium">Controle por competência e histórico de caixa</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex bg-zinc-900 p-1 rounded-xl mr-2">
            <button 
              onClick={() => setViewMode('mensal')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${viewMode === 'mensal' ? 'bg-black text-[var(--primary)] shadow-sm' : 'text-zinc-400'}`}
            >
              Mensal
            </button>
            <button 
              onClick={() => setViewMode('anual')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${viewMode === 'anual' ? 'bg-black text-[var(--primary)] shadow-sm' : 'text-zinc-400'}`}
            >
              Anual
            </button>
          </div>
          <button onClick={handleExportPDF} disabled={isExporting} className="bg-zinc-900 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase shadow-lg disabled:opacity-50 transition-all active:scale-95">
            {isExporting ? '...' : '📄 PDF'}
          </button>
          <button onClick={() => openModal('receita')} className="bg-[var(--primary)] text-[var(--primary-text)] px-4 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all active:scale-95 shadow-md">+ Receita</button>
          <button onClick={() => openModal('despesa')} className="bg-rose-600 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all active:scale-95 shadow-md">- Despesa</button>
        </div>
      </div>

      {/* Cards de Resumo Reativos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
        <div className="bg-[var(--primary)] p-6 rounded-3xl text-[var(--primary-text)] shadow-lg relative overflow-hidden group">
          <p className="text-[10px] font-black uppercase tracking-wider opacity-80 mb-1">Receita em {stats.periodLabel}</p>
          <h3 className="text-2xl font-black">R$ {stats.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
        </div>
        <div className="bg-zinc-900 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden group">
          <p className="text-[10px] font-black uppercase tracking-wider opacity-80 mb-1">Despesa em {stats.periodLabel}</p>
          <h3 className="text-2xl font-black">R$ {stats.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
        </div>
        <div className="bg-black p-6 rounded-3xl border border-zinc-800 shadow-sm border-b-4 border-b-[var(--primary)]">
          <p className="text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-1">Saldo Líquido ({viewMode})</p>
          <h3 className={`text-2xl font-black ${stats.balance >= 0 ? 'text-[var(--primary)]' : 'text-rose-500'}`}>
            R$ {stats.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Gráfico */}
        <div className="lg:col-span-2 bg-black p-6 lg:p-8 rounded-3xl shadow-sm border border-zinc-800 text-white">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-base lg:text-lg font-bold text-white">Performance em {selectedYear}</h3>
              <p className="text-xs text-zinc-400 font-medium">Fluxo financeiro consolidado do ano</p>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#a1a1aa', fontSize: 10, fontWeight: 700}} />
                <YAxis 
                  axisLine={false} tickLine={false} tick={{fill: '#a1a1aa', fontSize: 10, fontWeight: 700}} 
                  tickFormatter={(v) => v >= 1000 ? `R$ ${v/1000}k` : `R$ ${v}`}
                />
                <Tooltip cursor={{fill: '#18181b', radius: 10}} contentStyle={{ borderRadius: '16px', border: '1px solid #27272a', backgroundColor: 'black' }} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '20px', fontSize: '10px', fontWeight: 'bold' }} />
                <Bar dataKey="receitas" name="Receitas" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="despesas" name="Despesas" fill="#52525b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Extrato com Filtro Mensal */}
        <div className="bg-black p-6 lg:p-8 rounded-3xl shadow-sm border border-zinc-800 flex flex-col min-h-[500px]">
          <div className="mb-6">
            <h3 className="text-base font-bold text-white flex justify-between items-center mb-4">
              Extrato Detalhado
              <span className="text-[10px] bg-zinc-900 px-2 py-1 rounded-lg text-zinc-400 font-bold">{filteredTransactionsList.length} itens</span>
            </h3>
            
            {/* Seletores de Competência */}
            <div className="flex gap-2">
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-2 py-2 text-[10px] font-black uppercase text-white outline-none focus:ring-1 focus:ring-[var(--primary)] cursor-pointer"
              >
                {months.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select 
                value={selectedYear} 
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="w-24 bg-zinc-800 border border-zinc-700 rounded-xl px-2 py-2 text-[10px] font-black uppercase text-white outline-none focus:ring-1 focus:ring-[var(--primary)] cursor-pointer"
              >
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto pr-1 max-h-[400px] custom-scrollbar">
            {filteredTransactionsList.map((t) => (
              <div key={t.id} className="group flex items-center justify-between p-3 rounded-2xl transition-all border border-transparent hover:border-zinc-800 hover:bg-zinc-900/50 relative">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black ${t.type === 'receita' ? 'bg-[var(--primary-light)] text-[var(--primary-text-alt)]' : 'bg-rose-500/10 text-rose-400'}`}>
                    {t.type === 'receita' ? '↑' : '↓'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-black text-white truncate leading-none mb-1 uppercase tracking-tight">{t.description}</p>
                    <p className="text-[8px] text-zinc-400 font-bold uppercase">{t.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-[10px] font-black ${t.type === 'receita' ? 'text-[var(--primary)]' : 'text-zinc-200'}`}>
                    {t.type === 'receita' ? '+' : '-'} R$ {(t.amount / 1000).toFixed(1)}k
                  </p>
                  <p className="text-[8px] text-zinc-500 font-bold uppercase">{new Date(t.date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit' })} {months[selectedMonth].substring(0,3)}</p>
                </div>
                {/* Ações de item */}
                <div className="absolute right-0 top-0 bottom-0 flex items-center pr-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                   <div className="flex gap-1 pointer-events-auto">
                      <button onClick={() => openModal(t.type, t)} className="p-1.5 bg-zinc-800 shadow-sm border border-zinc-700 rounded-lg text-[8px] hover:text-[var(--primary)]">✎</button>
                      <button onClick={() => setTransactions(prev => prev.filter(item => item.id !== t.id))} className="p-1.5 bg-zinc-800 shadow-sm border border-zinc-700 rounded-lg text-[8px] hover:text-rose-500">✕</button>
                   </div>
                </div>
              </div>
            ))}
            {filteredTransactionsList.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-zinc-600 italic text-center">
                <span className="text-4xl mb-3">📭</span>
                <p className="text-[10px] font-black uppercase tracking-widest">Sem lançamentos para este período</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Lançamento */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-end lg:items-center justify-center p-0 lg:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-black w-full max-w-md rounded-t-3xl lg:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-300 border border-zinc-800">
            <div className="p-6 lg:p-8 text-white">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tighter">
                    {editingId ? 'Editar Registro' : (modalType === 'receita' ? 'Nova Receita' : 'Nova Despesa')}
                  </h3>
                  <p className="text-xs text-zinc-400 font-medium italic">Gestão de fluxo de caixa MyTeam</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-zinc-800 rounded-full text-zinc-400 hover:bg-zinc-700 transition-colors">✕</button>
              </div>

              <form onSubmit={handleSaveTransaction} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Descrição</label>
                  <input required type="text" className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold text-white focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Valor (R$)</label>
                    <input required type="number" step="0.01" className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold text-white focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Categoria</label>
                    <input required type="text" className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold text-white focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 ml-1">Data</label>
                  <input required type="date" className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3.5 text-sm font-bold text-white focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-zinc-800 text-zinc-300 rounded-2xl font-black text-[10px] uppercase hover:bg-zinc-700 transition-colors">Cancelar</button>
                  <button type="submit" className={`flex-1 py-4 rounded-2xl font-black text-[10px] uppercase text-white shadow-lg active:scale-95 transition-all ${modalType === 'receita' ? 'bg-[var(--primary)] shadow-[var(--primary)]/20' : 'bg-rose-600 shadow-rose-600/20'}`}>
                    Confirmar
                  </button>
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

export default Finances;