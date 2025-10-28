import { History, AlertCircle, CheckCircle, AlertTriangle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Diagnosis } from '../lib/supabase';
import { getDiagnosisHistory } from '../services/diagnosisService';

interface DiagnosisHistoryProps {
  onClose: () => void;
  onSelectDiagnosis: (diagnosis: Diagnosis) => void;
}

export default function DiagnosisHistory({ onClose, onSelectDiagnosis }: DiagnosisHistoryProps) {
  const [history, setHistory] = useState<Diagnosis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await getDiagnosisHistory();
      setHistory(data);
    } catch (error) {
      console.error('Error loading history:', error);
      alert('Failed to load history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'mild':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'moderate':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'severe':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <History className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Diagnosis History</h2>
              <p className="text-blue-100 text-sm">View your previous diagnoses</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <History className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No diagnosis history yet.</p>
              <p className="text-sm mt-2">Your previous diagnoses will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((diagnosis) => (
                <div
                  key={diagnosis.id}
                  onClick={() => onSelectDiagnosis(diagnosis)}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-lg hover:border-blue-300 cursor-pointer transition-all duration-300"
                >
                  <div className="flex gap-4">
                    <img
                      src={diagnosis.image_url}
                      alt="Diagnosis"
                      className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {diagnosis.disease_name}
                        </h3>
                        {getSeverityIcon(diagnosis.severity)}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full capitalize">
                          {diagnosis.severity}
                        </span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                          {diagnosis.confidence.toFixed(1)}% confidence
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                        {diagnosis.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(diagnosis.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
