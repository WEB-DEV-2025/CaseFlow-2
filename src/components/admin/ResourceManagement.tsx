import { useState } from 'react';
import { supabase, Resource, Case } from '../../lib/supabase';
import { Plus, Car, Wrench, X, AlertCircle } from 'lucide-react';

interface ResourceManagementProps {
  resources: Resource[];
  cases: Case[];
  onRefresh: () => void;
}

export default function ResourceManagement({ resources, cases, onRefresh }: ResourceManagementProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    type: 'vehicle' as 'vehicle' | 'equipment',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await supabase.from('resources').insert({
        name: formData.name,
        type: formData.type,
        status: 'available',
      });

      if (error) throw error;

      setFormData({ name: '', type: 'vehicle' });
      setShowAdd(false);
      onRefresh();
    } catch (err: any) {
      setError(err.message || 'Failed to add resource');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (resourceId: string, status: 'available' | 'allocated' | 'maintenance') => {
    try {
      await supabase
        .from('resources')
        .update({ status, assigned_to: status === 'available' ? null : undefined })
        .eq('id', resourceId);
      onRefresh();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-700 border-green-200';
      case 'allocated': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'maintenance': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Resource Management</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" />
          Add Resource
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {resources.map((resource) => {
          const Icon = resource.type === 'vehicle' ? Car : Wrench;
          const assignedCase = resource.assigned_to ? cases.find(c => c.id === resource.assigned_to) : null;

          return (
            <div
              key={resource.id}
              className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                    <Icon className="w-6 h-6 text-slate-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{resource.name}</h3>
                    <p className="text-sm text-slate-600 capitalize">{resource.type}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-slate-600 mb-2">Status</p>
                  <select
                    value={resource.status}
                    onChange={(e) => updateStatus(resource.id, e.target.value as any)}
                    className={`w-full px-3 py-2 rounded-lg text-sm font-medium border ${getStatusColor(resource.status)}`}
                  >
                    <option value="available">Available</option>
                    <option value="allocated">Allocated</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>

                {assignedCase && (
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-xs font-medium text-slate-600 mb-1">Assigned to:</p>
                    <p className="text-sm font-medium text-slate-900">{assignedCase.case_number}</p>
                    <p className="text-xs text-slate-600 truncate">{assignedCase.title}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {resources.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-500">
            No resources found. Add one to get started.
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Add New Resource</h3>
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
                <label className="block text-sm font-medium text-slate-700 mb-2">Resource Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="e.g., Patrol Car #101, Forensic Kit"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Resource Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'vehicle' })}
                    className={`py-3 px-4 rounded-lg border-2 font-medium transition flex items-center justify-center gap-2 ${
                      formData.type === 'vehicle'
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <Car className="w-4 h-4" />
                    Vehicle
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'equipment' })}
                    className={`py-3 px-4 rounded-lg border-2 font-medium transition flex items-center justify-center gap-2 ${
                      formData.type === 'equipment'
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <Wrench className="w-4 h-4" />
                    Equipment
                  </button>
                </div>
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
                  {loading ? 'Adding...' : 'Add Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
