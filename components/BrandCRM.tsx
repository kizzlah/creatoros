import React, { useState } from 'react';
import { useApp } from '../store';
import { BrandStatus, Brand } from '../types';
import { Search, Plus, ExternalLink, Mail, Edit, Trash2, User } from 'lucide-react';

const BrandCRM = () => {
  const { brands, addBrand, updateBrand, deleteBrand } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Brand>>({
    name: '',
    industry: '',
    email: '',
    website: '',
    status: BrandStatus.PROSPECT,
    pointOfContact: {
      name: '',
      role: '',
      email: ''
    }
  });

  const filteredBrands = brands.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.industry.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (brand?: Brand) => {
    if (brand) {
      setEditingBrand(brand);
      setFormData(brand);
    } else {
      setEditingBrand(null);
      setFormData({
        name: '',
        industry: '',
        email: '',
        website: '',
        status: BrandStatus.PROSPECT,
        pointOfContact: {
          name: '',
          role: '',
          email: ''
        }
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBrand) {
      updateBrand(editingBrand.id, formData);
    } else {
      addBrand(formData as Omit<Brand, 'id'>);
    }
    setIsModalOpen(false);
  };

  const getStatusColor = (status: BrandStatus) => {
    switch (status) {
      case BrandStatus.ACTIVE: return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case BrandStatus.WARM_LEAD: return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
      case BrandStatus.PAST_PARTNER: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default: return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0">
        <div>
           <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Brand CRM</h2>
           <p className="text-gray-500 dark:text-gray-400 text-sm">Manage relationships and contacts</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Brand
        </button>
      </div>

      <div className="relative flex-shrink-0">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input 
          type="text" 
          placeholder="Search brands by name or industry..." 
          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/95 backdrop-blur">Brand Name</th>
                <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/95 backdrop-blur">Industry</th>
                <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/95 backdrop-blur">Main Contact</th>
                <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/95 backdrop-blur">Point of Contact</th>
                <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/95 backdrop-blur">Status</th>
                <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300 text-right bg-gray-50 dark:bg-gray-800/95 backdrop-blur">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredBrands.map(brand => (
                <tr key={brand.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900 dark:text-white">{brand.name}</div>
                    <a href={`https://${brand.website}`} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center mt-1">
                      {brand.website} <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{brand.industry}</td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-gray-400" />
                      {brand.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {brand.pointOfContact?.name ? (
                        <div className="flex flex-col">
                            <div className="flex items-center font-medium text-gray-900 dark:text-white">
                                <User className="w-3 h-3 mr-1.5 text-gray-400" />
                                {brand.pointOfContact.name}
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400 ml-5">{brand.pointOfContact.role}</span>
                            <span className="text-xs text-gray-400 ml-5">{brand.pointOfContact.email}</span>
                        </div>
                    ) : (
                        <span className="text-gray-400 italic">No specific contact</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(brand.status)}`}>
                      {brand.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleOpenModal(brand)} className="p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteBrand(brand.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredBrands.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No brands found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden my-8 max-h-[90vh] overflow-y-auto transition-colors">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 sticky top-0 z-10">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{editingBrand ? 'Edit Brand' : 'Add New Brand'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Plus className="w-6 h-6 transform rotate-45" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              
              <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-200 uppercase tracking-wider border-b border-gray-100 dark:border-gray-700 pb-2">Company Info</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand Name</label>
                        <input 
                        required
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Industry</label>
                        <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        value={formData.industry}
                        onChange={(e) => setFormData({...formData, industry: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">General Email</label>
                        <input 
                        type="email" 
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Website</label>
                        <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        value={formData.website}
                        onChange={(e) => setFormData({...formData, website: e.target.value})}
                        />
                    </div>
                  </div>
              </div>

               <div className="space-y-4 bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/50">
                  <h4 className="text-sm font-semibold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider border-b border-indigo-200 dark:border-indigo-800 pb-2 flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Point of Contact
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-indigo-900 dark:text-indigo-200 mb-1">Contact Name</label>
                        <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-indigo-200 dark:border-indigo-800/50 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="e.g. Sarah Jones"
                        value={formData.pointOfContact?.name || ''}
                        onChange={(e) => setFormData({
                            ...formData, 
                            pointOfContact: { ...formData.pointOfContact!, name: e.target.value }
                        })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-indigo-900 dark:text-indigo-200 mb-1">Role / Title</label>
                        <input 
                        type="text" 
                        className="w-full px-3 py-2 border border-indigo-200 dark:border-indigo-800/50 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="e.g. Marketing Manager"
                        value={formData.pointOfContact?.role || ''}
                        onChange={(e) => setFormData({
                            ...formData, 
                            pointOfContact: { ...formData.pointOfContact!, role: e.target.value }
                        })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-indigo-900 dark:text-indigo-200 mb-1">Direct Email</label>
                        <input 
                        type="email" 
                        className="w-full px-3 py-2 border border-indigo-200 dark:border-indigo-800/50 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="sarah@brand.com"
                        value={formData.pointOfContact?.email || ''}
                        onChange={(e) => setFormData({
                            ...formData, 
                            pointOfContact: { ...formData.pointOfContact!, email: e.target.value }
                        })}
                        />
                    </div>
                  </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select 
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value as BrandStatus})}
                >
                  {Object.values(BrandStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Save Brand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandCRM;