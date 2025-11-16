import { useState, useEffect } from 'react';
import { supabase, Case, Officer, CaseUpdate } from '../../lib/supabase';
import { X, Plus, Calendar, User, FileText } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface CaseDetailsProps {
  caseData: Case;
  officers: Officer[];
  onClose: () => void;
  onUpdate: () => void;
}

export default function CaseDetails({ caseData, officers, onClose, onUpdate }: CaseDetailsProps) {
  const { user } = useAuth();
  const [updates, setUpdates] = useState<CaseUpdate[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddUpdate, setShowAddUpdate] = useState(false);
  const [newUpdate, setNewUpdate] = useState({ verdict: '', remarks: '' });
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({
    status: caseData.status,
    assigned_officer_id: caseData.assigned_officer_id || '',
  });

  useEffect(() => {
    loadUpdates();
  }, [caseData.id]);

  const loadUpdates = async () => {
    const { data } = await supabase
      .from('case_updates')
      .select('*')
      .eq('case_id', caseData.id)
      .order('session_number', { ascending: false });
    if (data) setUpdates(data);
  };

  const handleAddUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const nextSession = updates.length > 0 ? Math.max(...updates.map(u => u.session_number)) + 1 : 1;

      const { error } = await supabase.from('case_updates').insert({
        case_id: caseData.id,
        session_number: nextSession,
        verdict: newUpdate.verdict,
        remarks: newUpdate.remarks,
        updated_by: user?.id,
      });

      if (error) throw error;

      // Send email notification
      try {
        await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-case-notification`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            caseId: caseData.id,
            updateType: 'session_update',
            updateData: {
              session_number: nextSession,
              verdict: newUpdate.verdict,
              remarks: newUpdate.remarks,
            },
          }),
        });
      } catch (emailError) {
        console.error('Failed to send email notification:', emailError);
      }

      setNewUpdate({ verdict: '', remarks: '' });
      setShowAddUpdate(false);
      loadUpdates();
      onUpdate();
    } catch (error) {
      console.error('Error adding update:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCase = async () => {
    setLoading(true);
    try {
      const oldOfficerId = caseData.assigned_officer_id;
      const newOfficerId = editData.assigned_officer_id;

      // Store old case data for change detection
      const oldCaseData = {
        status: caseData.status,
        assigned_officer_id: caseData.assigned_officer_id,
      };

      const { error } = await supabase
        .from('cases')
        .update({
          status: editData.status,
          assigned_officer_id: newOfficerId || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', caseData.id);

      if (error) throw error;

      // Send email notification for case updates
      try {
        await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-case-notification`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            caseId: caseData.id,
            updateType: 'case_updated',
            updateData: {
              status: editData.status,
              assigned_officer_id: newOfficerId,
            },
            oldCaseData: oldCaseData,
          }),
        });
      } catch (emailError) {
        console.error('Failed to send email notification:', emailError);
      }

      if (oldOfficerId !== newOfficerId) {
        if (oldOfficerId) {
          const oldOfficer = officers.find(o => o.id === oldOfficerId);
          if (oldOfficer) {
            await supabase
              .from('officers')
              .update({ workload: Math.max(0, oldOfficer.workload - 1) })
              .eq('id', oldOfficerId);
          }
        }
        if (newOfficerId) {
          const newOfficer = officers.find(o => o.id === newOfficerId);
          if (newOfficer) {
            await supabase
              .from('officers')
              .update({ workload: newOfficer.workload + 1 })
              .eq('id', newOfficerId);
          }
        }
      }

      setEditMode(false);
      onUpdate();
    } catch (error) {
      console.error('Error updating case:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityLabel = (score: number) => {
    const labels = ['', 'Minor', 'Low', 'Medium', 'High', 'Critical'];
    return labels[score];
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 9) return 'text-red-600 bg-red-50';
    if (priority >= 7) return 'text-orange-600 bg-orange-50';
    if (priority >= 5) return 'text-yellow-600 bg-yellow-50';
    return 'text-blue-600 bg-blue-50';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{caseData.case_number}</h2>
            <p className="text-sm text-slate-600">{caseData.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs font-medium text-slate-600 mb-1">Severity</p>
              <p className="text-lg font-bold text-slate-900">
                {getSeverityLabel(caseData.severity_score)} ({caseData.severity_score})
              </p>
            </div>
            <div className={`rounded-lg p-4 ${getPriorityColor(caseData.computed_priority)}`}>
              <p className="text-xs font-medium mb-1">Priority Score</p>
              <p className="text-lg font-bold">{caseData.computed_priority.toFixed(2)}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs font-medium text-slate-600 mb-1">Status</p>
              <p className="text-lg font-bold text-slate-900 capitalize">
                {caseData.status.replace('_', ' ')}
              </p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs font-medium text-slate-600 mb-1">Station</p>
              <p className="text-lg font-bold text-slate-900">{caseData.station_id}</p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Description
            </h3>
            <p className="text-slate-900 whitespace-pre-wrap">{caseData.description}</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-700">Case Management</h3>
              {!editMode && (
                <button
                  onClick={() => setEditMode(true)}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Edit
                </button>
              )}
            </div>

            {editMode ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                  <select
                    value={editData.status}
                    onChange={(e) => setEditData({ ...editData, status: e.target.value as any })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Assigned Officer</label>
                  <select
                    value={editData.assigned_officer_id}
                    onChange={(e) => setEditData({ ...editData, assigned_officer_id: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {officers.map((officer) => (
                      <option key={officer.id} value={officer.id}>
                        {officer.name} - {officer.rank}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditMode(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateCase}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-700">Officer:</span>
                  <span className="font-medium text-slate-900">
                    {caseData.officers?.name || 'Unassigned'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-700">Created:</span>
                  <span className="font-medium text-slate-900">
                    {new Date(caseData.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Case Updates & Sessions</h3>
              <button
                onClick={() => setShowAddUpdate(!showAddUpdate)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
              >
                <Plus className="w-4 h-4" />
                Add Update
              </button>
            </div>

            {showAddUpdate && (
              <form onSubmit={handleAddUpdate} className="bg-blue-50 rounded-lg p-4 mb-4 space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Verdict</label>
                  <input
                    type="text"
                    value={newUpdate.verdict}
                    onChange={(e) => setNewUpdate({ ...newUpdate, verdict: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Hearing scheduled, Evidence submitted"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Remarks</label>
                  <textarea
                    required
                    rows={3}
                    value={newUpdate.remarks}
                    onChange={(e) => setNewUpdate({ ...newUpdate, remarks: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Session notes, progress updates, next steps..."
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddUpdate(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Adding...' : 'Add Update'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {updates.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">No updates yet</p>
              ) : (
                updates.map((update) => (
                  <div key={update.id} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full">
                          Session {update.session_number}
                        </span>
                        {update.verdict && (
                          <span className="text-sm font-medium text-slate-900">{update.verdict}</span>
                        )}
                      </div>
                      <span className="text-xs text-slate-600">
                        {new Date(update.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{update.remarks}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
