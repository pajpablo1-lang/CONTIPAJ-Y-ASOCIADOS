import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, Client } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { XCircleIcon } from './icons/XCircleIcon';


interface SalesModuleProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  clients: Client[];
}

const formatCurrency = (value: number | null) => {
    if (value === null || isNaN(value)) return '-';
    return new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ' }).format(value);
};

const formatNumber = (value: number | null) => {
    if (value === null || isNaN(value)) return '-';
    return value.toLocaleString();
}

export const SalesModule: React.FC<SalesModuleProps> = ({ transactions, onDelete, clients }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [customerFilter, setCustomerFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  
  const salesTransactions = useMemo(() => 
    transactions.filter(tx => tx.type === TransactionType.OUT), 
    [transactions]
  );
  
  const filteredTransactions = useMemo(() => {
    return salesTransactions.filter(tx => {
      const matchesSearch = tx.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ?? searchQuery === '';
      const matchesCustomer = customerFilter ? tx.customerName === customerFilter : true;
      const matchesDate = dateFilter ? tx.date === dateFilter : true;
      return matchesSearch && matchesCustomer && matchesDate;
    });
  }, [salesTransactions, searchQuery, customerFilter, dateFilter]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setCustomerFilter('');
    setDateFilter('');
  };

  const hasActiveFilters = searchQuery || customerFilter || dateFilter;

  return (
    <div className="bg-slate-800/50 p-4 sm:p-6 rounded-2xl border border-slate-700 shadow-lg">
      <h2 className="text-xl font-bold text-white mb-4">Historial de Ventas</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <input
          type="text"
          placeholder="Buscar por producto..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="md:col-span-2 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
        />
        <select
          value={customerFilter}
          onChange={(e) => setCustomerFilter(e.target.value)}
          className="block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
        >
          <option value="">Todos los clientes</option>
          {clients.map(client => (
            <option key={client.id} value={client.name}>{client.name}</option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
        />
        {hasActiveFilters && (
          <div className="md:col-start-4 flex items-center justify-center md:justify-start">
            <button 
              onClick={handleResetFilters}
              className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
            >
              <XCircleIcon className="h-5 w-5" />
              Limpiar Filtros
            </button>
          </div>
        )}
      </div>


      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-700">
          <thead className="bg-slate-800">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white sm:pl-6">Fecha</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-white">Producto</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-white">Cliente</th>
              <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-white">Cantidad</th>
              <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-white">Costo Unit. (Prom.)</th>
              <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-white">Costo Total</th>
              <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6 text-center text-sm font-semibold text-white">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {salesTransactions.length === 0 ? (
                <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-500">No se han registrado ventas.</td>
                </tr>
            ) : filteredTransactions.length === 0 ? (
                <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-500">No se encontraron ventas con los filtros aplicados.</td>
                </tr>
            ) : (
                filteredTransactions.map((tx) => (
              <tr key={tx.id}>
                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm text-slate-400 sm:pl-6">{tx.date}</td>
                <td className="px-3 py-4 text-sm text-slate-300">{tx.productName || '-'}</td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-400">{tx.customerName || '-'}</td>
                <td className="whitespace-nowrap px-3 py-4 text-right text-sm font-medium text-red-400">{formatNumber(tx.quantity)}</td>
                <td className="whitespace-nowrap px-3 py-4 text-right text-sm text-red-400">{formatCurrency(tx.unitCost)}</td>
                <td className="whitespace-nowrap px-3 py-4 text-right text-sm font-semibold text-red-400">{formatCurrency(tx.totalCost)}</td>
                <td className="whitespace-nowrap py-4 pl-3 pr-4 text-center text-sm font-medium sm:pr-6">
                    <button onClick={() => onDelete(tx.id)} className="text-slate-500 hover:text-red-400 transition-colors">
                        <TrashIcon className="h-5 w-5" />
                        <span className="sr-only">Eliminar</span>
                    </button>
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
    </div>
  );
};