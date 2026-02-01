import React, { useState } from 'react';
import { useApp } from '../store';
import { DealStatus, DeliverableType, Deal } from '../types';
import { Plus, Edit, Trash2, Calendar, DollarSign, Send } from 'lucide-react';

const DealsTracker = () => {
  const { deals, brands, addDeal, updateDeal, deleteDeal } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);

  const [formData, setFormData] = useState<Partial<Deal>>({
    brandId: '',
    status: DealStatus.CONTACTED,
    rate: 0,
    currency: 'USD',
    deliverables: [],
    followUpDate: new Date().toISOString().split('T')[0]
  });

  const getBrandName = (id: string) => brands.find(b => b.id === id)?.name || 'Unknown Brand';

  const handleOpenModal = (deal?: Deal) => {
    if (deal) {
      setEditingDeal(deal);
      setFormData(deal);
    } else {
      setEditingDeal(null);
      setFormData({
        brandId: brands[0]?.id || '',
        status: DealStatus.CONTACTED,
        rate: 0,
        currency: 'USD',
        deliverables: [],
        followUpDate: new Date().toISOString().split('T')[0]
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDeal) {
      updateDeal(editingDeal.id, formData);
    } else {
      addDeal(formData as Omit<Deal, 'id' | 'createdAt'>);
    }
    setIsModalOpen(false);
  };

  const toggleDeliverable = (type: DeliverableType) => {
    const current = formData.deliverables || [];
    if (current.includes(type)) {
      setFormData({ ...formData, deliverables: current.filter(d => d !== type) });
    } else {
      setFormData({ ...formData, deliverables: [...current, type] });
    }
  };

  const getStatusColor = (status: DealStatus) => {
    switch (status) {
      case DealStatus.SIGNED: return 'bg-indigo-100 text-indigo-800';
      case DealStatus.NEGOTIATING: return 'bg-amber-100 text-amber-800';
      case DealStatus.COMPLETED: return 'bg-green-100 text-green-800';
      case DealStatus.REJECTED: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Pitch & Partnership Tracker</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          disabled={brands.length === 0}
        >
          <Plus className="w-4 h-4 mr-2" />
          New Deal
        </button>
      </div>

      {brands.length === 0 && (
         <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 text-amber-800 text-sm">
           Please add a Brand in the CRM before creating a Deal.
         </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {deals.map(deal => (
          <div key={deal.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-lg text-gray-900">{getBrandName(deal.brandId)}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(deal.status)}`}>
                      {deal.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-2">
                  <span className="flex items-center">
                    <DollarSign className="w-4 h-4 mr-1 text-gray-400" />
                    {deal.rate} {deal.currency}
                  </span>
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                    Follow up: {new Date(deal.followUpDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {deal.deliverables.map(d => (
                    <span key={d} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded border border-gray-200">
                      {d}
                    </span>
                  ))}
                </div>
             </div>
             
             <div className="flex gap-2 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-4">
                {deal.status !== DealStatus.CONTACTED && (
                  <button 
                    onClick={() => updateDeal(deal.id, { status: DealStatus.CONTACTED })} 
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg flex items-center gap-2"
                    title="Mark as Contacted"
                  >
                    <Send className="w-4 h-4" />
                    <span className="md:hidden text-sm">Set Contacted</span>
                  </button>
                )}
                <button onClick={() => handleOpenModal(deal)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  <span className="md:hidden text-sm">Edit</span>
                </button>
                <button onClick={() => deleteDeal(deal.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  <span className="md:hidden text-sm">Delete</span>
                </button>
             </div>
          </div>
        ))}

        {deals.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-500">
            No deals tracked yet. Start pitching!
          </div>
        )}
      </div>

       {/* Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">{editingDeal ? 'Edit Deal' : 'New Deal'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Plus className="w-6 h-6 transform rotate-45" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                  <select 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    value={formData.brandId}
                    onChange={(e) => setFormData({...formData, brandId: e.target.value})}
                    required
                  >
                    <option value="" disabled>Select a brand</option>
                    {brands.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rate ({formData.currency})</label>
                    <input 
                      type="number" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                      value={formData.rate}
                      onChange={(e) => setFormData({...formData, rate: Number(e.target.value)})}
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value as DealStatus})}
                    >
                      {Object.values(DealStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>

                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Follow Up Date</label>
                    <input 
                      type="date" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                      value={formData.followUpDate ? new Date(formData.followUpDate).toISOString().split('T')[0] : ''}
                      onChange={(e) => setFormData({...formData, followUpDate: e.target.value})}
                    />
                </div>

                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Deliverables</label>
                    <div className="flex flex-wrap gap-2">
                      {Object.values(DeliverableType).map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => toggleDeliverable(type)}
                          className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${
                            formData.deliverables?.includes(type)
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Save Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DealsTracker;