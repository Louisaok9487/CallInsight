import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { CallAnalysis, SentimentType, ResolutionStatus, ChurnRisk } from '../types';
import { Smile, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react';

interface AnalyticsDashboardProps {
  data: CallAnalysis[];
}

const SENTIMENT_COLORS = {
  [SentimentType.POSITIVE]: '#22c55e', // green-500
  [SentimentType.NEUTRAL]: '#94a3b8', // slate-400
  [SentimentType.NEGATIVE]: '#ef4444', // red-500
};

const RISK_COLORS = {
  [ChurnRisk.LOW]: '#22c55e',
  [ChurnRisk.MEDIUM]: '#eab308',
  [ChurnRisk.HIGH]: '#ef4444',
};

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ data }) => {
  const stats = useMemo(() => {
    if (data.length === 0) return null;

    const avgScore = data.reduce((sum, curr) => sum + curr.satisfactionScore, 0) / data.length;
    const resolvedCount = data.filter(d => d.resolutionStatus === ResolutionStatus.RESOLVED).length;
    const resolutionRate = (resolvedCount / data.length) * 100;
    const highRiskCount = data.filter(d => d.churnRisk === ChurnRisk.HIGH).length;

    // Churn Risk Data
    const churnData = [
      { name: 'Low Risk', value: data.filter(d => d.churnRisk === ChurnRisk.LOW).length },
      { name: 'Medium Risk', value: data.filter(d => d.churnRisk === ChurnRisk.MEDIUM).length },
      { name: 'High Risk', value: data.filter(d => d.churnRisk === ChurnRisk.HIGH).length },
    ].filter(d => d.value > 0);

    // Resolution Status Data
    const resolutionData = [
      { name: 'Resolved', value: resolvedCount },
      { name: 'Follow-up / Unresolved', value: data.length - resolvedCount },
    ];

    return { avgScore, resolutionRate, highRiskCount, churnData, resolutionData };
  }, [data]);

  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      
      {/* KPI Card 1: CSAT */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Avg CSAT</h3>
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Smile className="w-6 h-6" />
          </div>
          <div>
            <span className="text-3xl font-bold text-slate-900">{stats.avgScore.toFixed(1)}</span>
            <span className="text-xs text-slate-400 ml-1">/ 10</span>
          </div>
        </div>
      </div>

      {/* KPI Card 2: Resolution Rate */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Resolution Rate</h3>
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-3xl font-bold text-slate-900">{stats.resolutionRate.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* KPI Card 3: Churn Risk */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">At Risk Customers</h3>
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-lg ${stats.highRiskCount > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-600'}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-3xl font-bold text-slate-900">{stats.highRiskCount}</span>
            <span className="text-xs text-slate-500 ml-1">High Risk</span>
          </div>
        </div>
      </div>

      {/* KPI Card 4: Total Volume */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Total Volume</h3>
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-3xl font-bold text-slate-900">{data.length}</span>
            <span className="text-xs text-slate-500 ml-1">Calls</span>
          </div>
        </div>
      </div>

      {/* Chart: Churn Distribution */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:col-span-2">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Customer Churn Risk Distribution</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.churnData} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
              <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {stats.churnData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.name === 'High Risk' ? '#ef4444' : entry.name === 'Medium Risk' ? '#eab308' : '#22c55e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart: Resolution Status */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:col-span-2">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Issue Resolution Breakdown</h3>
        <div className="h-48 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.resolutionData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={5}
                dataKey="value"
              >
                <Cell fill="#10b981" /> {/* Resolved */}
                <Cell fill="#f59e0b" /> {/* Unresolved */}
              </Pie>
              <Tooltip contentStyle={{borderRadius: '8px', border: 'none'}} />
              <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
