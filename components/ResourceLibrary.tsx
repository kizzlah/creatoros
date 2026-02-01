import React, { useState } from 'react';
import { useApp } from '../store';
import { Template } from '../types';
import { Copy, Plus, Trash2, Edit2, Search } from 'lucide-react';

const ResourceLibrary = () => {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<Template>>({
    name: '',
    subject: '',
    body: '',
    tags: []
  });

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleCreate = () => {
    setSelectedTemplate(null);
    setFormData({ name: 'New Template', subject: '', body: '', tags: [] });
    setIsEditing(true);
  };

  const handleSelect = (t: Template) => {
    setSelectedTemplate(t);
    setFormData(t);
    setIsEditing(false);
  };

  const handleSave = () => {
    if (selectedTemplate) {
      updateTemplate(selectedTemplate.id, formData);
      setSelectedTemplate({...selectedTemplate, ...formData} as Template);
    } else {
      addTemplate(formData as Omit<Template, 'id'>);
      // Reset view to list logic or select the new one (simplified here to just exit edit mode)
    }
    setIsEditing(false);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    // In a real app, add a toast notification here
    alert('Copied to clipboard!');
  };

  return (
    <div className="h-full flex gap-6">
      {/* Sidebar List */}
      <div className="w-1/3 min-w-[250px] bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-900">Templates</h3>
            <button onClick={handleCreate} className="p-1.5 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredTemplates.map(t => (
            <button
              key={t.id}
              onClick={() => handleSelect(t)}
              className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${
                selectedTemplate?.id === t.id 
                  ? 'bg-indigo-50 text-indigo-900 border border-indigo-100' 
                  : 'hover:bg-gray-50 text-gray-700'
              }`}
            >
              <div className="font-medium">{t.name}</div>
              <div className="text-xs text-gray-400 mt-1 truncate">{t.subject}</div>
              <div className="flex gap-1 mt-2">
                {t.tags.map(tag => (
                  <span key={tag} className="text-[10px] bg-gray-200 px-1.5 py-0.5 rounded text-gray-600">{tag}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Editor / Preview Area */}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
        {selectedTemplate || isEditing ? (
          <>
             <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
               {isEditing ? (
                 <input 
                   type="text" 
                   className="text-lg font-bold bg-transparent border-none focus:ring-0 w-full"
                   value={formData.name}
                   onChange={(e) => setFormData({...formData, name: e.target.value})}
                   placeholder="Template Name"
                 />
               ) : (
                 <h2 className="text-xl font-bold text-gray-900">{selectedTemplate?.name}</h2>
               )}
               
               <div className="flex gap-2">
                 {isEditing ? (
                    <button onClick={handleSave} className="px-4 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700">Save</button>
                 ) : (
                    <>
                      <button onClick={() => setIsEditing(true)} className="p-2 text-gray-500 hover:bg-white rounded-lg">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => selectedTemplate && deleteTemplate(selectedTemplate.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                 )}
               </div>
             </div>
             
             <div className="p-6 flex-1 overflow-y-auto space-y-6">
                <div>
                   <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Subject Line</label>
                   {isEditing ? (
                     <input 
                       className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                       value={formData.subject}
                       onChange={(e) => setFormData({...formData, subject: e.target.value})}
                     />
                   ) : (
                     <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <span className="text-gray-800 font-medium">{selectedTemplate?.subject}</span>
                        <button onClick={() => handleCopy(selectedTemplate?.subject || '')} className="text-indigo-600 hover:text-indigo-800">
                           <Copy className="w-4 h-4" />
                        </button>
                     </div>
                   )}
                </div>

                <div>
                   <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Body</label>
                   {isEditing ? (
                     <textarea 
                       className="w-full h-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                       value={formData.body}
                       onChange={(e) => setFormData({...formData, body: e.target.value})}
                     />
                   ) : (
                     <div className="relative group">
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 whitespace-pre-wrap text-sm text-gray-700 leading-relaxed min-h-[200px]">
                           {selectedTemplate?.body}
                        </div>
                        <button 
                           onClick={() => handleCopy(selectedTemplate?.body || '')} 
                           className="absolute top-4 right-4 text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity bg-white p-1 rounded shadow-sm"
                        >
                           <Copy className="w-4 h-4" />
                        </button>
                     </div>
                   )}
                </div>

                {isEditing && (
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tags (comma separated)</label>
                        <input 
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            value={formData.tags?.join(', ')}
                            onChange={(e) => setFormData({...formData, tags: e.target.value.split(',').map(s => s.trim())})}
                        />
                    </div>
                )}
             </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
             <div className="p-4 bg-gray-50 rounded-full mb-4">
                 <Search className="w-8 h-8" />
             </div>
             <p>Select a template to view or edit</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourceLibrary;