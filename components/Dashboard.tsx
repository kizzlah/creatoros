import React from 'react';
import { useApp } from '../store';
import { DealStatus, ProductionStage } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DollarSign, Briefcase, Video, AlertCircle } from 'lucide-react';

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 mt-2">{value}</h3>
      <p className="text-xs text-gray-500 mt-1">{subtext}</p>
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
  </div>
);

const Dashboard = () => {
  const { deals, projects } = useApp();

  // Calculate Metrics
  const projectedRevenue = deals
    .filter(d => d.status === DealStatus.SIGNED || d.status === DealStatus.NEGOTIATING)
    .reduce((sum, d) => sum + d.rate, 0);

  const activeDeals = deals.filter(d => 
    [DealStatus.CONTACTED, DealStatus.NEGOTIATING, DealStatus.SIGNED].includes(d.status)
  ).length;

  const pendingVideos = projects.filter(p => p.stage !== ProductionStage.POSTED).length;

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
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Projected Revenue" 
          value={`$${projectedRevenue.toLocaleString()}`} 
          subtext="From Signed & Negotiating deals"
          icon={DollarSign}
          color="bg-emerald-500"
        />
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Deal Funnel</h3>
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

        {/* Tasks List */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Upcoming Follow-ups</h3>
          {upcomingFollowUps.length === 0 ? (
            <div className="text-center py-10 text-gray-400">No urgent follow-ups</div>
          ) : (
            <div className="space-y-4">
              {upcomingFollowUps.map(deal => (
                <div key={deal.id} className="flex items-start gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="mt-1">
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Follow up on Deal #{deal.id.slice(0, 6)}</p>
                    <p className="text-sm text-gray-500">Status: {deal.status}</p>
                    <p className="text-xs text-gray-400 mt-1">Due: {new Date(deal.followUpDate).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;