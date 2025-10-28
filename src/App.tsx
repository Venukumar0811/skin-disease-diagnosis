import { useState } from 'react';
import { Activity, History, Loader2 } from 'lucide-react';
import ImageCapture from './components/ImageCapture';
import DiagnosisResult from './components/DiagnosisResult';
import HospitalFinder from './components/HospitalFinder';
import DiagnosisHistory from './components/DiagnosisHistory';
import About from './components/About';
import { Diagnosis } from './lib/supabase';
import { analyzeSkinCondition } from './services/diagnosisService';

type View = 'capture' | 'result' | 'hospitals' | 'history';

function App() {
  const [view, setView] = useState<View>('capture');
  const [currentDiagnosis, setCurrentDiagnosis] = useState<Diagnosis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [modelLoadError, setModelLoadError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleImageCapture = async (imageDataUrl: string) => {
    setIsAnalyzing(true);
    try {
      const diagnosis = await analyzeSkinCondition(imageDataUrl);
      setCurrentDiagnosis(diagnosis);
      setView('result');
    } catch (error: any) {
      console.error('Error analyzing image:', error);
      if (typeof error?.message === 'string' && error.message.startsWith('MODEL_NOT_AVAILABLE')) {
        // Show the full message (without the prefix) so the user sees details
        const msg = error.message.replace(/^MODEL_NOT_AVAILABLE:\s*/i, '');
        setModelLoadError(msg || 'Could not load ML model for predictions.');
      } else {
        alert('Failed to analyze image. Please try again.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewDiagnosis = () => {
    setCurrentDiagnosis(null);
    setView('capture');
  };

  const handleFindHospitals = () => {
    setView('hospitals');
  };

  const handleBackToResults = () => {
    setView('result');
  };

  const handleSelectDiagnosis = (diagnosis: Diagnosis) => {
    setCurrentDiagnosis(diagnosis);
    setShowHistory(false);
    setView('result');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SkinCare AI</h1>
                <p className="text-sm text-gray-600">Advanced Skin Disease Detection</p>
              </div>
            </div>
            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors"
            >
              <History className="w-5 h-5" />
              <span className="hidden sm:inline">History</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isAnalyzing ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mt-6">Analyzing Image...</h2>
            <p className="text-gray-600 mt-2">Our AI is examining the skin condition</p>
          </div>
        ) : (
          <>
            {modelLoadError && (
              <div className="max-w-4xl mx-auto mb-6 p-4 rounded-xl bg-red-50 border border-red-200">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-red-900 font-semibold">ML Model Unavailable</h3>
                    <p className="text-red-800 text-sm mt-1">{modelLoadError}</p>
                  </div>
                  <div>
                    <button
                      onClick={() => setModelLoadError(null)}
                      className="px-3 py-1 bg-red-200 text-red-900 rounded-md font-medium"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            )}
            {view === 'capture' && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 mb-3">
                    Upload or Capture Skin Image
                  </h2>
                  <p className="text-gray-600 max-w-2xl mx-auto">
                    Take a clear photo of the affected skin area or upload an existing image.
                    Our AI will analyze it and provide a preliminary diagnosis with recommendations.
                  </p>
                </div>
                <ImageCapture onImageCapture={handleImageCapture} />
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 max-w-2xl mx-auto">
                  <p className="text-sm text-blue-900 text-center">
                    <strong>Note:</strong> This tool provides preliminary analysis only. Always consult a healthcare professional for accurate diagnosis and treatment.
                  </p>
                </div>
              </div>
            )}

            {view === 'result' && currentDiagnosis && (
              <DiagnosisResult
                diagnosis={currentDiagnosis}
                onNewDiagnosis={handleNewDiagnosis}
                onFindHospitals={handleFindHospitals}
              />
            )}

            {view === 'hospitals' && (
              <HospitalFinder onBack={handleBackToResults} />
            )}
          </>
        )}
      </main>

      {showHistory && (
        <DiagnosisHistory
          onClose={() => setShowHistory(false)}
          onSelectDiagnosis={handleSelectDiagnosis}
        />
      )}

      {/* About section on the home page */}
      <About onImageCapture={handleImageCapture} />

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            SkinCare AI - Powered by advanced machine learning technology
          </p>
          <p className="text-center text-xs text-gray-500 mt-2">
            For educational purposes only. Not a substitute for professional medical advice.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
