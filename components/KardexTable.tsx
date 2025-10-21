import React from 'react';
import { KardexEntry } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { DownloadIcon } from './icons/DownloadIcon';


interface KardexTableProps {
  entries: KardexEntry[];
  onDelete: (id: string) => void;
}

const formatCurrency = (value: number | null) => {
    if (value === null || isNaN(value)) return '-';
    return new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ' }).format(value);
};

const formatNumber = (value: number | null) => {
    if (value === null || isNaN(value)) return '-';
    return value.toLocaleString();
}


export const KardexTable: React.FC<KardexTableProps> = ({ entries, onDelete }) => {
  const handleExportCSV = () => {
    const headers = [
      'Fecha',
      'Descripción',
      'Entrada Cant.',
      'Entrada Costo Unit.',
      'Entrada Total',
      'Salida Cant.',
      'Salida Costo Unit.',
      'Salida Total',
      'Saldo Cant.',
      'Saldo Costo Unit.',
      'Saldo Total',
    ];

    const formatValue = (value: number | null) => (value === null || isNaN(value) ? '' : value.toString());

    const csvRows = [
      headers.join(','),
      ...entries.map(entry => [
        `"${entry.date}"`,
        `"${entry.description.replace(/"/g, '""')}"`, // Escape double quotes
        formatValue(entry.inQuantity),
        formatValue(entry.inUnitCost),
        formatValue(entry.inTotalCost),
        formatValue(entry.outQuantity),
        formatValue(entry.outUnitCost),
        formatValue(entry.outTotalCost),
        formatValue(entry.balanceQuantity),
        formatValue(entry.balanceUnitCost),
        formatValue(entry.balanceTotalCost),
      ].join(','))
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // Add BOM for Excel compatibility
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'reporte_kardex.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-800/50 p-4 sm:p-6 rounded-2xl border border-slate-700 shadow-lg mt-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Libro Mayor de Inventario</h2>
        <button
          onClick={handleExportCSV}
          disabled={entries.length === 0}
          className="flex items-center gap-2 px-3 py-1.5 border border-slate-600 rounded-md shadow-sm text-sm font-medium text-slate-300 bg-slate-700/50 hover:bg-slate-700 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-slate-900"
        >
          <DownloadIcon className="h-4 w-4" />
          Exportar a CSV
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-700">
          <thead className="bg-slate-800">
            <tr>
              <th scope="col" rowSpan={2} className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white sm:pl-6">Fecha</th>
              <th scope="col" rowSpan={2} className="px-3 py-3.5 text-left text-sm font-semibold text-white">Descripción</th>
              <th scope="col" colSpan={3} className="px-3 py-3.5 text-center text-sm font-semibold text-white border-l border-r border-slate-600">ENTRADAS (Compras)</th>
              <th scope="col" colSpan={3} className="px-3 py-3.5 text-center text-sm font-semibold text-white border-r border-slate-600">SALIDAS (Ventas)</th>
              <th scope="col" colSpan={3} className="px-3 py-3.5 text-center text-sm font-semibold text-white">SALDO</th>
              <th scope="col" rowSpan={2} className="relative py-3.5 pl-3 pr-4 sm:pr-6 text-center text-sm font-semibold text-white"><span className="sr-only">Acciones</span>Acciones</th>
            </tr>
            <tr className="border-t border-slate-600">
                <th scope="col" className="py-2 text-center text-xs font-medium text-slate-400 border-l border-slate-600">Cant.</th>
                <th scope="col" className="py-2 text-center text-xs font-medium text-slate-400">Costo Unit.</th>
                <th scope="col" className="py-2 text-center text-xs font-medium text-slate-400 border-r border-slate-600">Total</th>
                <th scope="col" className="py-2 text-center text-xs font-medium text-slate-400">Cant.</th>
                <th scope="col" className="py-2 text-center text-xs font-medium text-slate-400">Costo Unit.</th>
                <th scope="col" className="py-2 text-center text-xs font-medium text-slate-400 border-r border-slate-600">Total</th>
                <th scope="col" className="py-2 text-center text-xs font-medium text-slate-400">Cant.</th>
                <th scope="col" className="py-2 text-center text-xs font-medium text-slate-400">Costo Unit.</th>
                <th scope="col" className="py-2 pr-4 text-center text-xs font-medium text-slate-400 sm:pr-6">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {entries.length === 0 ? (
                <tr>
                    <td colSpan={12} className="text-center py-10 text-slate-500">Aún no hay transacciones.</td>
                </tr>
            ) : (
                entries.map((entry) => (
              <tr key={entry.id}>
                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm text-slate-400 sm:pl-6">{entry.date}</td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-300">{entry.description}</td>
                
                <td className={`whitespace-nowrap py-4 text-sm text-center border-l border-slate-700 ${entry.inQuantity ? 'text-green-400 font-medium' : 'text-slate-500'}`}>{formatNumber(entry.inQuantity)}</td>
                <td className={`whitespace-nowrap py-4 text-sm text-center ${entry.inUnitCost ? 'text-green-400' : 'text-slate-500'}`}>{formatCurrency(entry.inUnitCost)}</td>
                <td className={`whitespace-nowrap py-4 text-sm text-center border-r border-slate-700 ${entry.inTotalCost ? 'text-green-400 font-semibold' : 'text-slate-500'}`}>{formatCurrency(entry.inTotalCost)}</td>

                <td className={`whitespace-nowrap py-4 text-sm text-center ${entry.outQuantity ? 'text-red-400 font-medium' : 'text-slate-500'}`}>{formatNumber(entry.outQuantity)}</td>
                <td className={`whitespace-nowrap py-4 text-sm text-center ${entry.outUnitCost ? 'text-red-400' : 'text-slate-500'}`}>{formatCurrency(entry.outUnitCost)}</td>
                <td className={`whitespace-nowrap py-4 text-sm text-center border-r border-slate-700 ${entry.outTotalCost ? 'text-red-400 font-semibold' : 'text-slate-500'}`}>{formatCurrency(entry.outTotalCost)}</td>
                
                <td className="whitespace-nowrap py-4 text-sm font-medium text-center text-white">{formatNumber(entry.balanceQuantity)}</td>
                <td className="whitespace-nowrap py-4 text-sm text-center text-slate-300">{formatCurrency(entry.balanceUnitCost)}</td>
                <td className="whitespace-nowrap py-4 pr-4 text-sm font-semibold text-center text-white sm:pr-6">{formatCurrency(entry.balanceTotalCost)}</td>
                <td className="whitespace-nowrap py-4 pl-3 pr-4 text-center text-sm font-medium sm:pr-6">
                    <button onClick={() => onDelete(entry.id)} className="text-slate-500 hover:text-red-400 transition-colors">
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