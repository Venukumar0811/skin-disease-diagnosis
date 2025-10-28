import { AlertCircle, CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react';
import { Diagnosis } from '../lib/supabase';

interface DiagnosisResultProps {
  diagnosis: Diagnosis;
  onNewDiagnosis: () => void;
  onFindHospitals: () => void;
}

export default function DiagnosisResult({ diagnosis, onNewDiagnosis, onFindHospitals }: DiagnosisResultProps) {
  const getSeverityIcon = () => {
    switch (diagnosis.severity) {
      case 'mild':
        return <CheckCircle className="w-8 h-8 text-green-500" />;
      case 'moderate':
        return <AlertTriangle className="w-8 h-8 text-yellow-500" />;
      case 'severe':
        return <AlertCircle className="w-8 h-8 text-red-500" />;
    }
  };

  const getSeverityColor = () => {
    switch (diagnosis.severity) {
      case 'mild':
        return 'bg-green-50 border-green-200';
      case 'moderate':
        return 'bg-yellow-50 border-yellow-200';
      case 'severe':
        return 'bg-red-50 border-red-200';
    }
  };

  const getSeverityTextColor = () => {
    switch (diagnosis.severity) {
      case 'mild':
        return 'text-green-800';
      case 'moderate':
        return 'text-yellow-800';
      case 'severe':
        return 'text-red-800';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex items-center gap-4 mb-6">
            {getSeverityIcon()}
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{diagnosis.disease_name}</h2>
              <div className="flex items-center gap-3 mt-2">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getSeverityColor()} ${getSeverityTextColor()} capitalize`}>
                  {diagnosis.severity}
                </span>
                <span className="text-gray-600">
                  Confidence: <span className="font-bold text-gray-900">{diagnosis.confidence.toFixed(1)}%</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <img
              src={diagnosis.image_url}
              alt="Analyzed skin condition"
              className="w-full h-64 object-cover rounded-xl"
            />
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-700 leading-relaxed">{diagnosis.description}</p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Recommendations</h3>
            <ul className="space-y-3">
              {diagnosis.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold mt-0.5">
                    {index + 1}
                  </span>
                  <span className="text-gray-700 leading-relaxed">{recommendation}</span>
                </li>
              ))}
            </ul>
          </div>

          {diagnosis.severity === 'severe' && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-900 mb-1">Medical Attention Required</h4>
                  <p className="text-red-800 text-sm">
                    This condition requires immediate professional medical evaluation. Please consult a dermatologist as soon as possible.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-900">
              <strong>Disclaimer:</strong> This is an AI-powered preliminary analysis and should not replace professional medical advice. Always consult with a qualified healthcare provider for accurate diagnosis and treatment.
            </p>
          </div>
        </div>

        <div className="bg-gray-50 px-6 py-4 md:px-8 flex flex-col md:flex-row gap-3">
          <button
            onClick={onFindHospitals}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
          >
            <ExternalLink className="w-5 h-5" />
            Find Nearby Hospitals
          </button>
          <button
            onClick={onNewDiagnosis}
            className="flex-1 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
          >
            New Diagnosis
          </button>
        </div>
      </div>
    </div>
  );
}
