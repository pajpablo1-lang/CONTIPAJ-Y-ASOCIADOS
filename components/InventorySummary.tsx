import React from 'react';

interface InventorySummaryProps {
  quantity: number;
  avgCost: number;
  totalValue: number;
}

const SummaryCard: React.FC<{ title: string; value: string; description: string }> = ({ title, value, description }) => (
  <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg">
    <h3 className="text-sm font-medium text-slate-400">{title}</h3>
    <p className="text-3xl font-bold text-white mt-2">{value}</p>
    <p className="text-xs text-slate-500 mt-1">{description}</p>
  </div>
);

export const InventorySummary: React.FC<InventorySummaryProps> = ({ quantity, avgCost, totalValue }) => {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ' }).format(value);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <SummaryCard title="Cantidad Total" value={quantity.toLocaleString()} description="Unidades actuales en inventario" />
      <SummaryCard title="Costo Promedio" value={formatCurrency(avgCost)} description="Costo promedio ponderado por unidad" />
      <SummaryCard title="Valor Total del Inventario" value={formatCurrency(totalValue)} description="Valor actual del inventario" />
    </div>
  );
};