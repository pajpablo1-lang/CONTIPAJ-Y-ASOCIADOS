import React, { useState } from 'react';
import { Supplier } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { PencilIcon } from './icons/PencilIcon';
import { PlusIcon } from './icons/PlusIcon';
import { SupplierFormDialog } from './SupplierFormDialog';

interface SuppliersModuleProps {
  suppliers: Supplier[];
  onAdd: (supplier: Omit<Supplier, 'id'>) => void;
  onUpdate: (supplier: Supplier) => void;
  onDelete: (id: string) => void;
}

export const SuppliersModule: React.FC<SuppliersModuleProps> = ({ suppliers, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [supplierToEdit, setSupplierToEdit] = useState<Supplier | null>(null);

  const handleOpenModal = (supplier?: Supplier) => {
    setSupplierToEdit(supplier || null);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSupplierToEdit(null);
  };

  const handleSave = (supplier: Omit<Supplier, 'id'> | Supplier) => {
    if ('id' in supplier) {
      onUpdate(supplier);
    } else {
      onAdd(supplier);
    }
  };

  return (
    <>
      <div className="bg-slate-800/50 p-4 sm:p-6 rounded-2xl border border-slate-700 shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Gestión de Proveedores</h2>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-3 py-1.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-slate-900 transition-colors"
          >
            <PlusIcon className="h-4 w-4" />
            Nuevo Proveedor
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-800">
              <tr>
                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white sm:pl-6">NIT</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-white">Nombre</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-white">Teléfono</th>
                <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6 text-center text-sm font-semibold text-white">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/50">
              {suppliers.length === 0 ? (
                  <tr>
                      <td colSpan={4} className="text-center py-10 text-slate-500">No hay proveedores registrados.</td>
                  </tr>
              ) : (
                  suppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm text-slate-400 sm:pl-6">{supplier.nit}</td>
                  <td className="px-3 py-4 text-sm font-medium text-white">{supplier.name}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-400">{supplier.phone || '-'}</td>
                  <td className="whitespace-nowrap py-4 pl-3 pr-4 text-center text-sm font-medium sm:pr-6">
                      <div className="flex items-center justify-center gap-x-4">
                        <button onClick={() => handleOpenModal(supplier)} className="text-slate-500 hover:text-sky-400 transition-colors">
                            <PencilIcon className="h-5 w-5" />
                            <span className="sr-only">Editar</span>
                        </button>
                        <button onClick={() => onDelete(supplier.id)} className="text-slate-500 hover:text-red-400 transition-colors">
                            <TrashIcon className="h-5 w-5" />
                            <span className="sr-only">Eliminar</span>
                        </button>
                      </div>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
      <SupplierFormDialog 
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        supplierToEdit={supplierToEdit}
      />
    </>
  );
};