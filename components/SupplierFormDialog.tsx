import React, { useState, useEffect } from 'react';
import { Supplier } from '../types';

interface SupplierFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (supplier: Omit<Supplier, 'id'> | Supplier) => void;
  supplierToEdit?: Supplier | null;
}

export const SupplierFormDialog: React.FC<SupplierFormDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  supplierToEdit,
}) => {
  const [nit, setNit] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (supplierToEdit) {
      setNit(supplierToEdit.nit);
      setName(supplierToEdit.name);
      setPhone(supplierToEdit.phone || '');
    } else {
      setNit('');
      setName('');
      setPhone('');
    }
    setError('');
  }, [supplierToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nit.trim() || !name.trim()) {
      setError('El NIT y el Nombre son campos obligatorios.');
      return;
    }
    const supplierData = {
        nit,
        name,
        phone,
    };
    if (supplierToEdit) {
      onSave({ ...supplierData, id: supplierToEdit.id });
    } else {
      onSave(supplierData);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-xl w-full max-w-md m-4">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <h3 className="text-lg font-bold text-white" id="modal-title">
              {supplierToEdit ? 'Editar Proveedor' : 'Nuevo Proveedor'}
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="nit" className="block text-sm font-medium text-slate-300">NIT</label>
                <input
                  type="text"
                  id="nit"
                  value={nit}
                  onChange={(e) => setNit(e.target.value)}
                  required
                  className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                  placeholder="Ej: 1234567-8"
                />
              </div>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-300">Nombre</label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                  placeholder="Nombre de la empresa"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-300">Teléfono (Opcional)</label>
                <input
                  type="tel"
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                  placeholder="Ej: 555-1234"
                />
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
            </div>
          </div>
          <div className="bg-slate-800/50 px-6 py-4 flex flex-row-reverse gap-3 rounded-b-2xl">
            <button
              type="submit"
              className="inline-flex w-full justify-center rounded-md border border-transparent bg-sky-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-800 sm:ml-3 sm:w-auto sm:text-sm transition-colors"
            >
              Guardar
            </button>
            <button
              type="button"
              className="inline-flex w-full justify-center rounded-md border border-slate-600 bg-transparent px-4 py-2 text-base font-medium text-slate-300 shadow-sm hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-800 sm:mt-0 sm:w-auto sm:text-sm transition-colors"
              onClick={onClose}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};