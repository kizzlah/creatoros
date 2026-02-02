import React from 'react';
import { useApp } from '../store';
import { DealStatus, ProductionStage } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Briefcase, Video, AlertCircle, FileText, CheckCircle } from 'lucide-react';

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-start justify-between transition-colors">
    <div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtext}</p>
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
  </div>
);

const Dashboard = () => {
  const { deals, projects } = useApp();

  const activeDeals = deals.filter(d => 
    [DealStatus.CONTACTED, DealStatus.NEGOTIATING, DealStatus.SIGNED].includes(d.status)
  ).length;

  const pendingVideos = projects.filter(p => p.stage !== ProductionStage.POSTED).length;
  
  const contentNeedsReview = projects.filter(p => p.stage === ProductionStage.BRAND_REVIEW || p.stage === ProductionStage.EDITING);
  const needsReviewCount = contentNeedsReview.length;

  const dealFunnelData = [
    { name: 'Contacted', value: deals.filter(d => d.status === DealStatus.CONTACTED).length, color: '#94a3b8' },
    { name: 'Negotiating', value: deals.filter(d => d.status === DealStatus.NEGOTIATING).length, color: '#fbbf24' },
    { name: 'Signed', value: deals.filter(d => d.status === DealStatus.SIGNED).length, color: '#4f46e5' },
    { name: 'Completed', value: deals.filter(d => d.status === DealStatus.COMPLETED).length, color: '#10b981' },
  ];

  const upcomingFollowUps = deals
    .filter(d => new Date(d.followUpDate) >= new Date() && d.status !== DealStatus.COMPLETED && d.status !== DealStatus.REJECTED)
    .sort((a, b) => new Date(a.followUpDate).getTime() - new Date(b.followUpDate).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <div className="text-sm text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Active Deals" 
          value={activeDeals} 
          subtext="In pipeline"
          icon={Briefcase}
          color="bg-blue-500"
        />
        <StatCard 
          title="Pending Content" 
          value={pendingVideos} 
          subtext="Videos in production"
          icon={Video}
          color="bg-indigo-500"
        />
         <StatCard 
          title="Needs Review" 
          value={needsReviewCount} 
          subtext="Editing or Brand Review"
          icon={FileText}
          color="bg-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Content Review Section */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col transition-colors">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Content Review Queue</h3>
            {contentNeedsReview.length === 0 ? (
                 <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-10">
                    <CheckCircle className="w-12 h-12 mb-2 opacity-20" />
                    <p>All content up to date!</p>
                 </div>
            ) : (
                <div className="space-y-3">
                    {contentNeedsReview.map(project => (
                        <div key={project.id} className="p-4 border border-gray-100 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50 flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`px-2 py-0.5 text-xs font-semibold rounded ${
                                        project.stage === ProductionStage.BRAND_REVIEW ? 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200' : 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-200'
                                    }`}>
                                        {project.stage}
                                    </span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">Updated: {new Date(project.updatedAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[200px]">{project.hookAndScript || 'Untitled Project'}</p>
                            </div>
                            <button className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300">Review</button>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Tasks List */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Upcoming Follow-ups</h3>
          {upcomingFollowUps.length === 0 ? (
            <div className="text-center py-10 text-gray-400">No urgent follow-ups</div>
          ) : (
            <div className="space-y-4">
              {upcomingFollowUps.map(deal => (
                <div key={deal.id} className="flex items-start gap-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="mt-1">
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Follow up on Deal #{deal.id.slice(0, 6)}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Status: {deal.status}</p>
                    <p className="text-xs text-gray-400 mt-1">Due: {new Date(deal.followUpDate).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

       {/* Chart */}
       <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Deal Funnel</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dealFunnelData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {dealFunnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
    </div>
  );
};

export default Dashboard;