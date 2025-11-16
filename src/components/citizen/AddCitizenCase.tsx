import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { X, AlertCircle, User, Mail, Phone } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface AddCitizenCaseProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddCitizenCase({ onClose, onSuccess }: AddCitizenCaseProps) {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity_score: 3,
    station_id: '',
    complainant_name: profile?.full_name || '',
    complainant_email: user?.email || '',
    complainant_phone: '',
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

      // Create the case description with complainant details
      const fullDescription = `COMPLAINANT DETAILS:
Name: ${formData.complainant_name}
Email: ${formData.complainant_email}
Phone: ${formData.complainant_phone}

CASE DESCRIPTION:
${formData.description}`;

      const { data: newCase, error: caseError } = await supabase.from('cases').insert({
        case_number: caseNumber,
        title: formData.title,
        description: fullDescription,
        severity_score: formData.severity_score,
        station_id: formData.station_id,
        filed_by: user?.id,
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

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to file case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">File New Case</h2>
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

          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-blue-900 mb-3">Complainant Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={formData.complainant_name}
                    onChange={(e) => setFormData({ ...formData, complainant_name: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Your full name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={formData.complainant_email}
                    onChange={(e) => setFormData({ ...formData, complainant_email: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={formData.complainant_phone}
                    onChange={(e) => setFormData({ ...formData, complainant_phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>
            </div>
          </div>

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
              placeholder="Brief description of the incident"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Detailed Description
            </label>
            <textarea
              required
              rows={6}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
              placeholder="Provide detailed information about the incident, including date, time, location, and any other relevant details..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Severity Level (1-5)
              </label>
              <select
                value={formData.severity_score}
                onChange={(e) => setFormData({ ...formData, severity_score: parseInt(e.target.value) })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              >
                <option value={1}>1 - Minor (Petty theft, noise complaint)</option>
                <option value={2}>2 - Low (Vandalism, minor disputes)</option>
                <option value={3}>3 - Medium (Assault, burglary)</option>
                <option value={4}>4 - High (Robbery, serious assault)</option>
                <option value={5}>5 - Critical (Murder, terrorism)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nearest Police Station
              </label>
              <input
                type="text"
                required
                value={formData.station_id}
                onChange={(e) => setFormData({ ...formData, station_id: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="e.g., PS-001, Central Police Station"
              />
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> Your case will be reviewed by the authorities and assigned to an officer. 
              You will receive email notifications about any updates to your case.
            </p>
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
              {loading ? 'Filing Case...' : 'File Case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}