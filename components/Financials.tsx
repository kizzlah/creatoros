import React from 'react';
import { useApp } from '../store';
import { DealStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DollarSign } from 'lucide-react';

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

const Financials = () => {
  const { deals } = useApp();

  // Metrics
  const projectedRevenue = deals
    .filter(d => d.status === DealStatus.SIGNED || d.status === DealStatus.NEGOTIATING)
    .reduce((sum, d) => sum + d.rate, 0);

  const totalSignedRevenue = deals
    .filter(d => d.status === DealStatus.SIGNED || d.status === DealStatus.COMPLETED)
    .reduce((sum, d) => sum + d.rate, 0);

  const potentialRevenue = deals
    .filter(d => d.status === DealStatus.CONTACTED || d.status === DealStatus.NEGOTIATING)
    .reduce((sum, d) => sum + d.rate, 0);

  const pendingPayments = deals
    .filter(d => d.status === DealStatus.SIGNED)
    .reduce((sum, d) => sum + d.rate, 0);

  // Charts Logic (Mocked monthly data for now, ideally grounded in deals created date)
  const revenueData = [
    { name: 'Jan', value: 2400 },
    { name: 'Feb', value: 1398 },
    { name: 'Mar', value: 9800 },
    { name: 'Apr', value: 3908 },
    { name: 'May', value: 4800 },
    { name: 'Jun', value: 3800 },
    { name: 'Jul', value: 4300 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Financial Overview</h1>
        <div className="text-sm text-gray-500 dark:text-gray-400">FY 2024</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
          title="Total Earnings" 
          value={`$${totalSignedRevenue.toLocaleString()}`} 
          subtext="From Signed & Comp. deals"
          icon={DollarSign}
          color="bg-emerald-600"
        />
        <StatCard 
          title="Projected" 
          value={`$${projectedRevenue.toLocaleString()}`} 
          subtext="Includes Negotiating"
          icon={DollarSign}
          color="bg-blue-500"
        />
        <StatCard 
          title="Pipeline Value" 
          value={`$${potentialRevenue.toLocaleString()}`} 
          subtext="All active pitches"
          icon={DollarSign}
          color="bg-amber-500"
        />
        <StatCard 
            title="Pending Payment" 
            value={`$${pendingPayments.toLocaleString()}`} 
            subtext="Signed but not Completed"
            icon={DollarSign}
            color="bg-indigo-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Revenue Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af' }} />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }} 
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f9fafb' }}
                />
                <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent Transactions</h3>
             <div className="space-y-4">
                {deals.filter(d => d.status === DealStatus.SIGNED || d.status === DealStatus.COMPLETED).slice(0,5).map(deal => (
                    <div key={deal.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div>
                            <p className="font-medium text-sm text-gray-900 dark:text-white">Deal #{deal.id.slice(0,4)}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(deal.createdAt).toLocaleDateString()}</p>
                        </div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">+${deal.rate}</span>
                    </div>
                ))}
                {deals.filter(d => d.status === DealStatus.SIGNED).length === 0 && (
                    <p className="text-sm text-gray-400 text-center py-4">No recent transactions</p>
                )}
             </div>
        </div>
      </div>
    </div>
  );
};

export default Financials;