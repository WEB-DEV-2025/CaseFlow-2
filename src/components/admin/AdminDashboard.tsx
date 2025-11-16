import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Case, Officer, Resource } from '../../lib/supabase';
import { LogOut, Plus, Calendar, Users, Briefcase, TrendingUp } from 'lucide-react';
import CaseList from './CaseList';
import AddCase from './AddCase';
import OfficerManagement from './OfficerManagement';
import ResourceManagement from './ResourceManagement';
import Statistics from './Statistics';

type Tab = 'dashboard' | 'cases' | 'officers' | 'resources';

export default function AdminDashboard() {
  const { signOut, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [cases, setCases] = useState<Case[]>([]);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [showAddCase, setShowAddCase] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [casesRes, officersRes, resourcesRes] = await Promise.all([
        supabase.from('cases').select('*, officers(*)').order('computed_priority', { ascending: false }),
        supabase.from('officers').select('*').order('name'),
        supabase.from('resources').select('*').order('name'),
      ]);

      if (casesRes.data) setCases(casesRes.data);
      if (officersRes.data) setOfficers(officersRes.data);
      if (resourcesRes.data) setResources(resourcesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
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
                <h1 className="text-xl font-bold text-slate-900">CaseFlow Admin</h1>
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
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('cases')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
              activeTab === 'cases'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Cases
          </button>
          <button
            onClick={() => setActiveTab('officers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
              activeTab === 'officers'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            Officers
          </button>
          <button
            onClick={() => setActiveTab('resources')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
              activeTab === 'resources'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Resources
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Statistics cases={cases} officers={officers} resources={resources} />
            )}

            {activeTab === 'cases' && (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">Case Management</h2>
                  <button
                    onClick={() => setShowAddCase(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Case
                  </button>
                </div>
                <CaseList cases={cases} officers={officers} onRefresh={loadData} />
              </>
            )}

            {activeTab === 'officers' && (
              <OfficerManagement officers={officers} onRefresh={loadData} />
            )}

            {activeTab === 'resources' && (
              <ResourceManagement resources={resources} cases={cases} onRefresh={loadData} />
            )}
          </>
        )}
      </div>

      {showAddCase && (
        <AddCase
          officers={officers}
          onClose={() => setShowAddCase(false)}
          onSuccess={() => {
            setShowAddCase(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}
