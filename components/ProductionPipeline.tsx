import React, { useState } from 'react';
import { useApp } from '../store';
import { ProductionStage, Project } from '../types';
import { Link, CheckCircle, Clock, FileText, ChevronRight, Plus, X } from 'lucide-react';

const ProductionPipeline = () => {
  const { projects, deals, brands, updateProject } = useApp();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const getDealDetails = (dealId: string) => {
    const deal = deals.find(d => d.id === dealId);
    const brand = brands.find(b => b.id === deal?.brandId);
    return { deal, brand };
  };

  const stages = Object.values(ProductionStage);

  const handleStageChange = (projectId: string, newStage: ProductionStage) => {
    updateProject(projectId, { stage: newStage });
  };

  const handleUpdateDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProject) {
        updateProject(selectedProject.id, selectedProject);
        setSelectedProject(null);
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex justify-between items-center flex-shrink-0">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Content Pipeline</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Track content production status</p>
        </div>
        <div className="text-sm bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-lg border border-indigo-100 dark:border-indigo-800/50 hidden sm:block">
            Drag & Drop simulation: Click cards to edit/move
        </div>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
        <div className="flex h-full gap-6 min-w-[1200px]">
          {stages.map(stage => {
            const stageProjects = projects.filter(p => p.stage === stage);
            
            return (
              <div key={stage} className="flex-1 flex flex-col min-w-[280px] bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700 p-2">
                <div className="flex items-center justify-between mx-2 mb-3 mt-1">
                  <h3 className="font-semibold text-gray-700 dark:text-gray-200">{stage}</h3>
                  <span className="bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full text-xs font-medium border border-gray-200 dark:border-gray-600 shadow-sm">
                    {stageProjects.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 px-2 pb-2">
                  {stageProjects.map(project => {
                    const { brand, deal } = getDealDetails(project.dealId);
                    return (
                      <div 
                        key={project.id}
                        onClick={() => setSelectedProject(project)}
                        className="bg-white dark:bg-gray-700/80 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 cursor-pointer hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-500 transition-all group"
                      >
                         <div className="flex justify-between items-start mb-2">
                            <span className="font-semibold text-gray-800 dark:text-gray-100 line-clamp-1">
                                {brand?.name || 'Unknown Brand'}
                            </span>
                         </div>
                         <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 flex flex-wrap gap-1">
                            {deal?.deliverables.map(d => (
                                <span key={d} className="bg-gray-50 dark:bg-gray-600 px-1.5 py-0.5 rounded border border-gray-100 dark:border-gray-500">{d}</span>
                            ))}
                         </div>
                         {project.postDate && (
                             <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-2">
                                 <Clock className="w-3 h-3 mr-1" />
                                 Due: {new Date(project.postDate).toLocaleDateString()}
                             </div>
                         )}
                         <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-50 dark:border-gray-600">
                            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium group-hover:underline">Details</span>
                            <ChevronRight className="w-4 h-4 text-gray-300 dark:text-gray-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors" />
                         </div>
                      </div>
                    );
                  })}
                  {stageProjects.length === 0 && (
                      <div className="h-24 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm italic">
                          No projects
                      </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg transition-colors">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 rounded-t-xl">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Project Details</h3>
                    <button onClick={() => setSelectedProject(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <form onSubmit={handleUpdateDetails} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Stage</label>
                        <select 
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            value={selectedProject.stage}
                            onChange={(e) => setSelectedProject({...selectedProject, stage: e.target.value as ProductionStage})}
                        >
                            {stages.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hook & Script Notes</label>
                        <textarea 
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                            value={selectedProject.hookAndScript}
                            onChange={(e) => setSelectedProject({...selectedProject, hookAndScript: e.target.value})}
                            placeholder="Write your hook and script outline here..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Post Date</label>
                        <input 
                            type="date"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            value={selectedProject.postDate || ''}
                            onChange={(e) => setSelectedProject({...selectedProject, postDate: e.target.value})}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Asset Link (Drive/Dropbox/TikTok)</label>
                        <div className="flex">
                            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 sm:text-sm">
                                <Link className="w-4 h-4" />
                            </span>
                            <input 
                                type="url"
                                className="flex-1 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-r-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                                value={selectedProject.assetLink || ''}
                                onChange={(e) => setSelectedProject({...selectedProject, assetLink: e.target.value})}
                                placeholder="https://..."
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button type="button" onClick={() => setSelectedProject(null)} className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                        <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">Save Changes</button>
                    </div>
                </form>
            </div>
          </div>
      )}
    </div>
  );
};

export default ProductionPipeline;