import React from 'react';
import { useApp } from '../store';
import { DealStatus, ProductionStage } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Briefcase, Video, AlertCircle, FileText, CheckCircle } from 'lucide-react';

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-start justify-between transition-colors">
    <div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 font-mono tracking-tight">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtext}</p>
    </div>
    <div className={`p-3 rounded-lg ${color} shadow-sm border border-gray-900/10 dark:border-white/10`}>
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
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-center flex-shrink-0">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Dashboard</h1>
            <div className="text-sm text-gray-500 dark:text-gray-400 font-mono mt-1">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 pb-4 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
            title="ACTIVE DEALS" 
            value={activeDeals} 
            subtext="In pipeline"
            icon={Briefcase}
            color="bg-blue-600 dark:bg-blue-700"
            />
            <StatCard 
            title="PENDING CONTENT" 
            value={pendingVideos} 
            subtext="Videos in production"
            icon={Video}
            color="bg-indigo-600 dark:bg-indigo-700"
            />
            <StatCard 
            title="NEEDS REVIEW" 
            value={needsReviewCount} 
            subtext="Editing or Brand Review"
            icon={FileText}
            color="bg-amber-600 dark:bg-amber-700"
            />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Content Review Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col transition-colors">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-indigo-500" />
                    Content Review Queue
                </h3>
                {contentNeedsReview.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-10 border-2 border-dashed border-gray-100 dark:border-gray-700 rounded-lg">
                        <CheckCircle className="w-12 h-12 mb-2 opacity-20" />
                        <p className="font-mono text-sm">All content up to date!</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {contentNeedsReview.map(project => (
                            <div key={project.id} className="p-4 border border-gray-100 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50 flex items-center justify-between hover:border-gray-300 dark:hover:border-gray-500 transition-colors">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`px-2 py-0.5 text-xs font-bold font-mono rounded ${
                                            project.stage === ProductionStage.BRAND_REVIEW ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300' : 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300'
                                        }`}>
                                            {project.stage}
                                        </span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">{new Date(project.updatedAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[200px]">{project.hookAndScript || 'Untitled Project'}</p>
                                </div>
                                <button className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 uppercase tracking-wider">Review</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Tasks List */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Upcoming Follow-ups
            </h3>
            {upcomingFollowUps.length === 0 ? (
                <div className="text-center py-10 text-gray-400 font-mono text-sm border-2 border-dashed border-gray-100 dark:border-gray-700 rounded-lg">No urgent follow-ups</div>
            ) : (
                <div className="space-y-4">
                {upcomingFollowUps.map(deal => (
                    <div key={deal.id} className="flex items-start gap-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-600 transition-all">
                    <div className="mt-1">
                        <div className="w-2 h-2 rounded-full bg-amber-500 ring-4 ring-amber-100 dark:ring-amber-900/30"></div>
                    </div>
                    <div>
                        <p className="font-medium text-gray-900 dark:text-white">Follow up: Deal #{deal.id.slice(0, 6)}</p>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded font-mono uppercase">{deal.status}</span>
                            <span className="text-xs text-gray-400 font-mono">Due: {new Date(deal.followUpDate).toLocaleDateString()}</span>
                        </div>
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
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-gray-700" />
                    <XAxis 
                        dataKey="name" 
                        fontSize={12} 
                        tickLine={false} 
                        axisLine={false} 
                        tick={{ fill: '#6b7280', fontSize: 12, fontFamily: 'monospace' }}
                        className="dark:text-gray-400"
                    />
                    <YAxis hide />
                    <Tooltip 
                        cursor={{ fill: 'transparent' }} 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                        itemStyle={{ fontFamily: 'monospace' }}
                    />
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
    </div>
  );
};

export default Dashboard;