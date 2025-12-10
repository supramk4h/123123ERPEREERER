
import React, { useState } from 'react';
import { Customer, AppState } from '../types';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { Modal } from './Modal';

interface CustomersProps {
  customers: Customer[];
  state: AppState;
  onAdd: (c: Omit<Customer, 'id'>) => void;
  onUpdate: (c: Customer) => void;
  onDelete: (id: number) => void;
  checkPermission: () => boolean;
}

export const Customers: React.FC<CustomersProps> = ({ customers, state, onAdd, onUpdate, onDelete, checkPermission }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [formData, setFormData] = useState({ name: '', phone: '', address: '', openingBalance: '' });

  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setFormData({ name: '', phone: '', address: '', openingBalance: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Customer) => {
    setEditingCustomer(c);
    setFormData({ 
      name: c.name, 
      phone: c.phone, 
      address: c.address,
      openingBalance: c.openingBalance ? c.openingBalance.toString() : ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      phone: formData.phone,
      address: formData.address,
      openingBalance: formData.openingBalance ? parseFloat(formData.openingBalance) : 0
    };

    if (editingCustomer) {
      if (!checkPermission()) return;
      onUpdate({ ...editingCustomer, ...payload });
    } else {
      onAdd(payload);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: number) => {
    if (!checkPermission()) return;
    if (window.confirm('Delete customer? This will cascadingly delete related sales and vouchers.')) {
      onDelete(id);
    }
  };

  const getBalance = (customer: Customer) => {
    const opening = customer.openingBalance || 0;
    const sales = state.sales.filter(s => s.customerId === customer.id).reduce((sum, s) => sum + s.total, 0);
    const received = state.receivables.filter(r => r.customerId === customer.id).reduce((sum, r) => sum + r.amount, 0);
    return (opening + sales) - received;
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Customer Management</h2>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
        >
          <Plus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search customers..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
              <tr>
                <th className="p-4 font-semibold">Name</th>
                <th className="p-4 font-semibold">Phone</th>
                <th className="p-4 font-semibold">Address</th>
                <th className="p-4 font-semibold text-right">Op. Balance</th>
                <th className="p-4 font-semibold text-right">Total Balance</th>
                <th className="p-4 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map(c => {
                  const balance = getBalance(c);
                  return (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="p-4 font-medium text-gray-900">{c.name}</td>
                      <td className="p-4 text-gray-600">{c.phone}</td>
                      <td className="p-4 text-gray-600">{c.address}</td>
                      <td className="p-4 text-right text-gray-400 text-sm">
                        {c.openingBalance ? `$${c.openingBalance.toLocaleString()}` : '-'}
                      </td>
                      <td className={`p-4 text-right font-medium ${balance > 0 ? 'text-red-500' : 'text-green-600'}`}>
                        ${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-4 flex justify-center space-x-2">
                        <button 
                          onClick={() => handleOpenEdit(c)}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(c.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    No customers found. Add one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingCustomer ? "Edit Customer" : "Add New Customer"}
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Name</label>
            <input 
              required
              placeholder="e.g. John Doe"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
            <input 
              required
              type="tel"
              placeholder="+1 234 567 8900"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
            <input 
              required
              placeholder="Full Address"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={formData.address}
              onChange={e => setFormData({...formData, address: e.target.value})}
            />
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Opening Balance <span className="text-gray-400 font-normal">(Optional)</span></label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              <input 
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                value={formData.openingBalance}
                onChange={e => setFormData({...formData, openingBalance: e.target.value})}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Amount the customer owes you from before this system.</p>
          </div>

          <button 
            type="submit" 
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-sm mt-2"
          >
            {editingCustomer ? 'Update Customer' : 'Save Customer'}
          </button>
        </form>
      </Modal>
    </div>
  );
};