import { useState } from 'react';
import { supabase, Officer } from '../../lib/supabase';
import { Plus, User, X, AlertCircle } from 'lucide-react';

interface OfficerManagementProps {
  officers: Officer[];
  onRefresh: () => void;
}

export default function OfficerManagement({ officers, onRefresh }: OfficerManagementProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    rank: '',
    station_id: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await supabase.from('officers').insert({
        name: formData.name,
        rank: formData.rank,
        station_id: formData.station_id,
        availability: true,
        workload: 0,
      });

      if (error) throw error;

      setFormData({ name: '', rank: '', station_id: '' });
      setShowAdd(false);
      onRefresh();
    } catch (err: any) {
      setError(err.message || 'Failed to add officer');
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (officer: Officer) => {
    try {
      await supabase
        .from('officers')
        .update({ availability: !officer.availability })
        .eq('id', officer.id);
      onRefresh();
    } catch (error) {
      console.error('Error updating availability:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Officer Management</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" />
          Add Officer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {officers.map((officer) => (
          <div
            key={officer.id}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{officer.name}</h3>
                  <p className="text-sm text-slate-600">{officer.rank}</p>
                </div>
              </div>
              <button
                onClick={() => toggleAvailability(officer)}
                className={`w-3 h-3 rounded-full transition ${
                  officer.availability ? 'bg-green-500' : 'bg-red-500'
                }`}
                title={officer.availability ? 'Available' : 'Unavailable'}
              />
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Station:</span>
                <span className="font-medium text-slate-900">{officer.station_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Workload:</span>
                <span className="font-medium text-slate-900">{officer.workload} cases</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Status:</span>
                <span className={`font-medium ${officer.availability ? 'text-green-600' : 'text-red-600'}`}>
                  {officer.availability ? 'Available' : 'Unavailable'}
                </span>
              </div>
            </div>
          </div>
        ))}

        {officers.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-500">
            No officers found. Add one to get started.
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Add New Officer</h3>
              <button
                onClick={() => setShowAdd(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Officer name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Rank</label>
                <input
                  type="text"
                  required
                  value={formData.rank}
                  onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="e.g., Inspector, Sub-Inspector"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Station ID</label>
                <input
                  type="text"
                  required
                  value={formData.station_id}
                  onChange={(e) => setFormData({ ...formData, station_id: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="e.g., PS-001"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Officer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
