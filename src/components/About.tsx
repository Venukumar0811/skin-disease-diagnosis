import { Camera, Cpu, Stethoscope, Database, Cloud, Layout, Users } from 'lucide-react';
import { useState } from 'react';
import ImageCapture from './ImageCapture';

interface AboutProps {
  onImageCapture?: (imageDataUrl: string) => void;
}

export default function About({ onImageCapture }: AboutProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openCameraModal = () => setIsModalOpen(true);
  const closeCameraModal = () => setIsModalOpen(false);

  const handleCaptured = (dataUrl: string) => {
    // forward to parent handler if provided
    if (onImageCapture) onImageCapture(dataUrl);
    closeCameraModal();
  };
  return (
    <>
      {/* Camera Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-11/12 max-w-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold">Take or Upload Photo</h4>
              <button
                onClick={closeCameraModal}
                className="p-2 text-gray-500 hover:text-gray-700"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <ImageCapture onImageCapture={handleCaptured} />
          </div>
        </div>
      )}

      {/* Main About Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" id="about">
        <div className="bg-white shadow-sm border border-gray-100 rounded-2xl p-8">
          <header className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">About SkinCare AI</h2>
            <p className="text-gray-600 mt-2">Empowering early skin disease detection through AI — for both patients and doctors.</p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-3">Our Mission</h3>
            <p className="text-gray-600 mb-4">
              Our mission is to make <strong>skin health screening accessible and intelligent</strong> for everyone. Using the power of Artificial Intelligence, <em>Skin_Dis</em> helps users identify potential skin conditions in seconds — promoting early detection, awareness, and support for medical professionals.
            </p>

            <h3 className="text-xl font-semibold text-gray-800 mb-3">How It Works</h3>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start gap-3">
                  <button onClick={openCameraModal} aria-label="Open camera" className="p-1 rounded-md hover:bg-gray-100">
                    <Camera className="w-6 h-6 text-blue-600 mt-1" />
                  </button>
                  <div>
                    <strong>Upload Image</strong>
                    <div className="text-sm text-gray-600">Users can capture or upload a clear photo of their skin. Click the camera icon to open the camera.</div>
                  </div>
                </li>

              <li className="flex items-start gap-3">
                <Cpu className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <strong>AI Analysis</strong>
                  <div className="text-sm text-gray-600">Our deep learning model (powered by TensorFlow.js) processes the image securely in the browser.</div>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Stethoscope className="w-6 h-6 text-red-600 mt-1" />
                <div>
                  <strong>Instant Insights</strong>
                  <div className="text-sm text-gray-600">Receive possible skin condition matches, severity levels, and recommendations.</div>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Users className="w-6 h-6 text-indigo-600 mt-1" />
                <div>
                  <strong>Doctor Support</strong>
                  <div className="text-sm text-gray-600">The tool assists doctors with quick visual analysis and reference data.</div>
                </div>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-3">Technology Behind Skin_Dis</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                <Cpu className="w-6 h-6 text-blue-600" />
                <div>
                  <div className="font-semibold">AI Model</div>
                  <div className="text-sm text-gray-600">TensorFlow.js — image classification using a CNN trained on the HAM10000 dataset.</div>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                <Cloud className="w-6 h-6 text-cyan-600" />
                <div>
                  <div className="font-semibold">Database</div>
                  <div className="text-sm text-gray-600">Supabase — secure cloud storage & user history (PostgreSQL).</div>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                <Layout className="w-6 h-6 text-violet-600" />
                <div>
                  <div className="font-semibold">Frontend</div>
                  <div className="text-sm text-gray-600">React + Vite with TypeScript, styled with Tailwind CSS and Material UI components.</div>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                <Database className="w-6 h-6 text-emerald-600" />
                <div>
                  <div className="font-semibold">Model Training</div>
                  <div className="text-sm text-gray-600">Trained using the HAM10000 dataset in Google Colab (TensorFlow + Keras). Exported to TensorFlow.js format for in-browser inference.</div>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">Developed By</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="font-semibold">Venu Kumar &amp; Kalyani</p>
              <p className="text-sm text-gray-600">Institute of Aeronautical Engineering College<br/>Department of Computer Science &amp; Engineering (AI &amp; ML)</p>
              
            </div>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">Disclaimer</h3>
            <div className="text-sm text-gray-600 bg-yellow-50 p-4 rounded-lg border border-yellow-100">
              This application is intended <strong>for educational and early-screening purposes only</strong>. It is <strong>not a substitute for professional medical advice, diagnosis, or treatment.</strong> Always seek the advice of a qualified dermatologist for accurate evaluation.
            </div>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">Contact / Feedback</h3>
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-700">
                <div>Have feedback or want to collaborate?</div>
                <div className="text-sm text-gray-600">GitHub: <a href="https://github.com/Venukumar0811/skin-disease-diagnosis" className="text-blue-600 hover:underline">github.com/Venukumar0811/skin-disease-diagnosis</a></div>
              </div>
            </div>

          </div>
        </div>
      </div>
  </section>
  {isModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl shadow-lg w-11/12 max-w-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold">Take or Upload Photo</h4>
            <button
              aria-label="Close camera"
              onClick={closeCameraModal}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          <ImageCapture onImageCapture={handleCaptured} />
        </div>
      </div>
    )}
    </>
  );
}


