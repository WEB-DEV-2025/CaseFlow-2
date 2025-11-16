import { useState } from 'react';
import { supabase, Officer } from '../../lib/supabase';
import { X, AlertCircle, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface AddCaseProps {
  officers: Officer[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddCase({ officers, onClose, onSuccess }: AddCaseProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity_score: 3,
    station_id: '',
    assigned_officer_id: '',
    citizen_email: '',
  });

  const generateCaseNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `FIR-${year}-${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const caseNumber = generateCaseNumber();

      // Find citizen by email if provided
      let citizenId = user?.id;
      if (formData.citizen_email) {
        const { data: citizen, error: citizenError } = await supabase
          .from('profiles')
          .select('id')
          .eq('email', formData.citizen_email)
          .single();
        
        if (citizenError) {
          throw new Error(`Citizen with email ${formData.citizen_email} not found`);
        }
        citizenId = citizen.id;
      }

      const { data: newCase, error: caseError } = await supabase.from('cases').insert({
        case_number: caseNumber,
        title: formData.title,
        description: formData.description,
        severity_score: formData.severity_score,
        station_id: formData.station_id,
        assigned_officer_id: formData.assigned_officer_id || null,
        filed_by: citizenId,
        status: 'pending',
      }).select().single();

      if (caseError) throw caseError;

      // Send email notification for new case
      try {
        const emailResponse = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-case-notification`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            caseId: newCase.id,
            updateType: 'case_created',
            updateData: {},
          }),
        });
        
        const emailResult = await emailResponse.json();
        console.log('Email notification response:', emailResult);
        
        if (!emailResult.success) {
          console.error('Email notification failed:', emailResult.error);
        } else if (!emailResult.emailSent) {
          console.warn('Email notification attempted but may not have been sent:', emailResult);
        }
      } catch (emailError) {
        console.error('Failed to send email notification:', emailError);
      }

      if (formData.assigned_officer_id) {
        const officer = officers.find(o => o.id === formData.assigned_officer_id);
        if (officer) {
          await supabase
            .from('officers')
            .update({ workload: officer.workload + 1 })
            .eq('id', formData.assigned_officer_id);
        }
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to create case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Add New Case</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Case Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholder="Brief description of the case"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Full Description / FIR Details
            </label>
            <textarea
              required
              rows={5}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
              placeholder="Detailed information about the case, FIR details, complainant information, etc."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Severity Score (1-5)
              </label>
              <select
                value={formData.severity_score}
                onChange={(e) => setFormData({ ...formData, severity_score: parseInt(e.target.value) })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              >
                <option value={1}>1 - Minor (Petty theft)</option>
                <option value={2}>2 - Low (Vandalism)</option>
                <option value={3}>3 - Medium (Assault)</option>
                <option value={4}>4 - High (Robbery)</option>
                <option value={5}>5 - Critical (Murder, Terrorism)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Station ID
              </label>
              <input
                type="text"
                required
                value={formData.station_id}
                onChange={(e) => setFormData({ ...formData, station_id: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="e.g., PS-001"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Citizen Email (Optional)
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={formData.citizen_email}
                onChange={(e) => setFormData({ ...formData, citizen_email: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="citizen@example.com (leave empty to file for yourself)"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Enter citizen's email to file case on their behalf
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Assign Officer (Optional)
            </label>
            <select
              value={formData.assigned_officer_id}
              onChange={(e) => setFormData({ ...formData, assigned_officer_id: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            >
              <option value="">Assign Later</option>
              {officers
                .filter(o => o.availability)
                .sort((a, b) => a.workload - b.workload)
                .map((officer) => (
                  <option key={officer.id} value={officer.id}>
                    {officer.name} - {officer.rank} (Workload: {officer.workload})
                  </option>
                ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
