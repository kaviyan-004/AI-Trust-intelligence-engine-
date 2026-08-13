import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  CheckCircle, 
  Activity, 
  Search, 
  Filter, 
  RefreshCw, 
  Plus 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getDashboardStats, clearHistory } from '../services/historyStorage';
import DetailModal from './DetailModal';

export default function Dashboard({ onNavigateToAnalyze }) {
  const [stats, setStats] = useState(getDashboardStats());
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [selectedRecord, setSelectedRecord] = useState(null);

  const handleReset = () => {
    clearHistory();
    setStats(getDashboardStats());
  };

  // Filter history records
  const filteredHistory = stats.history.filter(item => {
    const matchesSearch = item.input.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.summary && item.summary.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = typeFilter === 'ALL' || item.type.toUpperCase().includes(typeFilter);
    const matchesRisk = riskFilter === 'ALL' || item.level.toUpperCase().includes(riskFilter);
    return matchesSearch && matchesType && matchesRisk;
  });

  const chartData = [
    { name: 'Highly Trusted', count: stats.highlyTrusted, color: '#16A34A' },
    { name: 'Trusted', count: stats.trusted, color: '#22C55E' },
    { name: 'Suspicious', count: stats.suspicious, color: '#D97706' },
    { name: 'High Risk', count: stats.highRisk, color: '#DC2626' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner / Call to Action */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-mono font-bold uppercase tracking-wider">
              AITIE Research Prototype
            </span>
            <span className="text-slate-500 text-xs font-mono">• Multi-Modal XAI Engine</span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
            Digital Trust Assessment Dashboard
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Unified digital trust scoring across web URLs, NLP text, and QR code inputs with transparent explainability feature attribution.
          </p>
        </div>

        <button
          onClick={() => onNavigateToAnalyze('url')}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Analysis</span>
        </button>
      </div>

      {/* Metrics Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Scans */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Scans</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">{stats.total}</div>
          <p className="text-[11px] text-slate-500 mt-1">All multi-modal runs</p>
        </div>

        {/* Highly Trusted */}
        <div className="p-4 rounded-xl bg-white border border-emerald-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Highly Trusted</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2 font-mono">{stats.highlyTrusted}</div>
          <p className="text-[11px] text-slate-500 mt-1">Score: 90 – 100</p>
        </div>

        {/* Trusted */}
        <div className="p-4 rounded-xl bg-white border border-green-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-green-700 uppercase tracking-wider">Trusted</span>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </div>
          <div className="text-2xl font-extrabold text-green-600 mt-2 font-mono">{stats.trusted}</div>
          <p className="text-[11px] text-slate-500 mt-1">Score: 70 – 89</p>
        </div>

        {/* Suspicious */}
        <div className="p-4 rounded-xl bg-white border border-amber-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Suspicious</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600 mt-2 font-mono">{stats.suspicious}</div>
          <p className="text-[11px] text-slate-500 mt-1">Score: 40 – 69</p>
        </div>

        {/* High Risk */}
        <div className="p-4 rounded-xl bg-white border border-rose-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">High Risk</span>
            <AlertOctagon className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-rose-600 mt-2 font-mono">{stats.highRisk}</div>
          <p className="text-[11px] text-slate-500 mt-1">Score: 0 – 39</p>
        </div>
      </div>

      {/* Analytics Chart & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Trust Category Breakdown</h3>
              <p className="text-xs text-slate-500">Distribution of evaluated digital assets by trust classification.</p>
            </div>
            <span className="text-xs text-blue-600 font-mono font-semibold">XAI Category Metric</span>
          </div>

          <div className="h-48 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System Capabilities Card */}
        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Multi-Modal Modules</h3>
            <p className="text-xs text-slate-500">Active engine components in current prototype.</p>

            <div className="space-y-2.5 mt-4">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-800 font-semibold">1. URL Security Engine</span>
                <span className="text-emerald-600 font-mono font-bold">Active (100%)</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-800 font-semibold">2. Text NLP Risk Engine</span>
                <span className="text-emerald-600 font-mono font-bold">Active (100%)</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-800 font-semibold">3. QR Matrix Extractor</span>
                <span className="text-emerald-600 font-mono font-bold">Active (100%)</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">4. Image Deepfake Engine</span>
                <span className="text-blue-600 font-mono font-semibold">Future Scope</span>
              </div>
            </div>
          </div>

          <div className="pt-2 text-[11px] text-slate-500 border-t border-slate-100 flex items-center justify-between">
            <span>Proposed Paper Scope</span>
            <span className="text-blue-600 font-mono font-semibold">Rule + Weight Prototype</span>
          </div>
        </div>
      </div>

      {/* Recent Analysis Table */}
      <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Digital Trust Scans</h3>
            <p className="text-xs text-slate-500">History of analyzed digital inputs stored locally.</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              title="Reset history to sample demo entries"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Demos</span>
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600"
            >
              <option value="ALL">All Input Types</option>
              <option value="URL">URL</option>
              <option value="TEXT">Text / News</option>
              <option value="QR">QR Code</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="HIGHLY TRUSTED">Highly Trusted</option>
              <option value="TRUSTED">Trusted</option>
              <option value="SUSPICIOUS">Suspicious</option>
              <option value="HIGH RISK">High Risk</option>
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 border-collapse">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Digital Input Content</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Trust Score</th>
                <th className="px-4 py-3">Risk Level</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((row) => {
                  let badgeBg = 'bg-emerald-50 text-emerald-700 border-emerald-300';
                  if (row.level === 'TRUSTED') badgeBg = 'bg-green-50 text-green-700 border-green-300';
                  if (row.level === 'SUSPICIOUS') badgeBg = 'bg-amber-50 text-amber-800 border-amber-300';
                  if (row.level === 'HIGH RISK') badgeBg = 'bg-rose-50 text-rose-700 border-rose-300';

                  return (
                    <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-900 max-w-xs truncate">
                        {row.input}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500">
                        {row.type}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center font-mono font-bold text-xs text-slate-900">
                            {row.score}
                          </div>
                          <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden hidden sm:block">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${row.score}%`,
                                backgroundColor: row.score >= 90 ? '#16a34a' : row.score >= 70 ? '#22c55e' : row.score >= 40 ? '#d97706' : '#dc2626'
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badgeBg}`}>
                          {row.level}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">
                        {row.displayTime || 'Recent'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedRecord(row)}
                          className="px-3 py-1 rounded bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-300 hover:border-blue-300 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs"
                        >
                          View XAI
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">
                    No matching analysis records found in history.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRecord && (
        <DetailModal
          item={selectedRecord}
          onClose={() => setSelectedRecord(null)}
          onReanalyze={(rec) => {
            setSelectedRecord(null);
            onNavigateToAnalyze(rec.type.toLowerCase().includes('qr') ? 'qr' : rec.type.toLowerCase().includes('text') ? 'text' : 'url', rec.input);
          }}
        />
      )}
    </div>
  );
}
