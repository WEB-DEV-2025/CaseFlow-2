import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Case, CaseUpdate } from '../../lib/supabase';
import { LogOut, Briefcase, Clock, CheckCircle, FileText, Calendar, User, Plus } from 'lucide-react';
import AddCitizenCase from './AddCitizenCase';

export default function CitizenDashboard() {
  const { signOut, profile } = useAuth();
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [updates, setUpdates] = useState<CaseUpdate[]>([]);
  const [showAddCase, setShowAddCase] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCases();
  }, []);

  useEffect(() => {
    if (selectedCase) {
      loadUpdates(selectedCase.id);
    }
  }, [selectedCase]);

  const loadCases = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cases')
        .select('*, officers(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setCases(data);
    } catch (error) {
      console.error('Error loading cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUpdates = async (caseId: string) => {
    try {
      const { data, error } = await supabase
        .from('case_updates')
        .select('*')
        .eq('case_id', caseId)
        .order('session_number', { ascending: false });

      if (error) throw error;
      if (data) setUpdates(data);
    } catch (error) {
      console.error('Error loading updates:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Pending Review' };
      case 'in_progress':
        return { icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Under Investigation' };
      case 'resolved':
        return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Resolved' };
      case 'closed':
        return { icon: CheckCircle, color: 'text-slate-600', bg: 'bg-slate-50', label: 'Closed' };
      default:
        return { icon: Clock, color: 'text-slate-600', bg: 'bg-slate-50', label: status };
    }
  };

  const getProgressPercentage = (status: string) => {
    switch (status) {
      case 'pending': return 25;
      case 'in_progress': return 60;
      case 'resolved': return 100;
      case 'closed': return 100;
      default: return 0;
    }
  };

  const getSeverityColor = (score: number) => {
    if (score >= 5) return 'bg-red-100 text-red-700';
    if (score >= 4) return 'bg-orange-100 text-orange-700';
    if (score >= 3) return 'bg-yellow-100 text-yellow-700';
    return 'bg-blue-100 text-blue-700';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">CaseFlow Portal</h1>
                <p className="text-xs text-slate-600">{profile?.full_name}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">My Cases</h2>
              <p className="text-slate-600">Track the progress of your filed cases</p>
            </div>
            <button
              onClick={() => setShowAddCase(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              File New Case
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : cases.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-slate-200">
            <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">No Cases Found</h3>
            <p className="text-slate-600">You don't have any registered cases yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {cases.map((caseItem) => {
                const statusInfo = getStatusInfo(caseItem.status);
                const StatusIcon = statusInfo.icon;
                const isSelected = selectedCase?.id === caseItem.id;

                return (
                  <div
                    key={caseItem.id}
                    onClick={() => setSelectedCase(caseItem)}
                    className={`bg-white rounded-xl p-6 shadow-sm border-2 cursor-pointer transition ${
                      isSelected ? 'border-blue-600' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900 mb-1">{caseItem.case_number}</h3>
                        <p className="text-slate-700 text-sm line-clamp-2">{caseItem.title}</p>
                      </div>
                      <span className={`px-3 py-1 text-xs font-medium rounded-full ${getSeverityColor(caseItem.severity_score)}`}>
                        Priority {caseItem.severity_score}
                      </span>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className={`flex items-center gap-2 ${statusInfo.color}`}>
                          <StatusIcon className="w-4 h-4" />
                          <span className="text-sm font-medium">{statusInfo.label}</span>
                        </div>
                        <span className="text-xs text-slate-600">
                          {getProgressPercentage(caseItem.status)}% Complete
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${getProgressPercentage(caseItem.status)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(caseItem.created_at).toLocaleDateString()}
                      </div>
                      {caseItem.officers && (
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {caseItem.officers.name}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:sticky lg:top-8 h-fit">
              {selectedCase ? (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                  <div className="border-b border-slate-200 p-6">
                    <h3 className="text-xl font-bold text-slate-900 mb-1">{selectedCase.case_number}</h3>
                    <p className="text-slate-700">{selectedCase.title}</p>
                  </div>

                  <div className="p-6 space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Case Details
                      </h4>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-sm text-slate-900 whitespace-pre-wrap">{selectedCase.description}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-600 mb-1">Station</p>
                        <p className="text-sm font-bold text-slate-900">{selectedCase.station_id}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-600 mb-1">Assigned Officer</p>
                        <p className="text-sm font-bold text-slate-900">
                          {selectedCase.officers?.name || 'Pending'}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Case Timeline & Updates
                      </h4>
                      <div className="space-y-3">
                        {updates.length === 0 ? (
                          <p className="text-sm text-slate-500 text-center py-6">
                            No updates available yet
                          </p>
                        ) : (
                          updates.map((update) => (
                            <div
                              key={update.id}
                              className="relative pl-6 pb-4 border-l-2 border-slate-200 last:border-0"
                            >
                              <div className="absolute left-0 top-0 -translate-x-[9px] w-4 h-4 bg-blue-600 rounded-full border-4 border-white" />
                              <div className="bg-slate-50 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="px-2 py-1 bg-blue-600 text-white text-xs font-medium rounded">
                                    Session {update.session_number}
                                  </span>
                                  <span className="text-xs text-slate-600">
                                    {new Date(update.created_at).toLocaleDateString()}
                                  </span>
                                </div>
                                {update.verdict && (
                                  <p className="font-medium text-slate-900 text-sm mb-1">{update.verdict}</p>
                                )}
                                <p className="text-sm text-slate-700">{update.remarks}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-slate-200">
                  <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Select a Case</h3>
                  <p className="text-slate-600">Click on any case to view its details and timeline</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showAddCase && (
        <AddCitizenCase
          onClose={() => setShowAddCase(false)}
          onSuccess={() => {
            setShowAddCase(false);
            loadCases();
          }}
        />
      )}
    </div>
  );
}
