import { Case, Officer, Resource } from '../../lib/supabase';
import { Briefcase, Users, CheckCircle, Clock, AlertTriangle, Car } from 'lucide-react';

interface StatisticsProps {
  cases: Case[];
  officers: Officer[];
  resources: Resource[];
}

export default function Statistics({ cases, officers, resources }: StatisticsProps) {
  const pendingCases = cases.filter(c => c.status === 'pending').length;
  const inProgressCases = cases.filter(c => c.status === 'in_progress').length;
  const resolvedCases = cases.filter(c => c.status === 'resolved' || c.status === 'closed').length;
  const highPriorityCases = cases.filter(c => c.computed_priority >= 7).length;

  const availableOfficers = officers.filter(o => o.availability).length;
  const availableResources = resources.filter(r => r.status === 'available').length;

  const stats = [
    {
      label: 'Total Cases',
      value: cases.length,
      icon: Briefcase,
      color: 'bg-blue-500',
      textColor: 'text-blue-700',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Pending Cases',
      value: pendingCases,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-700',
      bgColor: 'bg-yellow-50',
    },
    {
      label: 'In Progress',
      value: inProgressCases,
      icon: AlertTriangle,
      color: 'bg-orange-500',
      textColor: 'text-orange-700',
      bgColor: 'bg-orange-50',
    },
    {
      label: 'Resolved',
      value: resolvedCases,
      icon: CheckCircle,
      color: 'bg-green-500',
      textColor: 'text-green-700',
      bgColor: 'bg-green-50',
    },
    {
      label: 'High Priority',
      value: highPriorityCases,
      icon: AlertTriangle,
      color: 'bg-red-500',
      textColor: 'text-red-700',
      bgColor: 'bg-red-50',
    },
    {
      label: 'Available Officers',
      value: availableOfficers,
      icon: Users,
      color: 'bg-teal-500',
      textColor: 'text-teal-700',
      bgColor: 'bg-teal-50',
    },
    {
      label: 'Available Resources',
      value: availableResources,
      icon: Car,
      color: 'bg-cyan-500',
      textColor: 'text-cyan-700',
      bgColor: 'bg-cyan-50',
    },
  ];

  const topPriorityCases = cases
    .sort((a, b) => b.computed_priority - a.computed_priority)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Dashboard Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-lg`}>
                    <Icon className={`w-6 h-6 ${stat.textColor}`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Top Priority Cases</h3>
          <div className="space-y-3">
            {topPriorityCases.length === 0 ? (
              <p className="text-slate-500 text-sm">No cases available</p>
            ) : (
              topPriorityCases.map((caseItem) => (
                <div
                  key={caseItem.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">{caseItem.case_number}</p>
                    <p className="text-sm text-slate-600 truncate">{caseItem.title}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        caseItem.computed_priority >= 9
                          ? 'bg-red-100 text-red-700'
                          : caseItem.computed_priority >= 7
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      Priority: {caseItem.computed_priority.toFixed(1)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Officer Workload</h3>
          <div className="space-y-3">
            {officers.slice(0, 5).map((officer) => (
              <div key={officer.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate">{officer.name}</p>
                  <p className="text-sm text-slate-600">{officer.rank}</p>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <span className="text-sm font-medium text-slate-700">
                    {officer.workload} cases
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      officer.availability ? 'bg-green-500' : 'bg-red-500'
                    }`}
                  />
                </div>
              </div>
            ))}
            {officers.length === 0 && (
              <p className="text-slate-500 text-sm">No officers available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
