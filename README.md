# AI-Powered Skin Disease Diagnosis System

A modern web application that uses deep learning to detect and diagnose skin conditions, integrated with hospital finder functionality for dermatologist referrals.

## Technologies Used

### Frontend
- **React + TypeScript** - For building the user interface with type safety
- **Vite** - Next generation frontend tooling
- **Tailwind CSS** - For utility-first styling
- **Lucide React** - For beautiful icons
- **TensorFlow.js** - For running the CNN model in the browser

### Backend & Database
- **Supabase** - Serverless backend service providing:
  - Real-time PostgreSQL database
  - Authentication and user management
  - Row Level Security (RLS) policies
  - Auto-generated REST and GraphQL APIs
- **PostgreSQL** - The underlying database used with Supabase
- **SQL** - For database migrations and queries
- **Edge Functions** - Serverless functions (if needed) written in TypeScript

### Machine Learning
- **TensorFlow** - For training the CNN model
- **Keras** - High-level neural network API
- **Python** - For model training and data preprocessing
- **Jupyter Notebook** - For model development and training

### APIs
- **Google Places API** - For hospital location services
- **Geolocation API** - For user location detection

## Features

- Real-time skin disease detection using your device's camera
- High-accuracy convolutional neural network (CNN) model
- Medical history tracking and storage
- Nearby dermatologist and hospital finder
- Responsive design that works on both mobile and desktop
- Offline model inference capability

## CNN Model Details

The project uses a custom Convolutional Neural Network (CNN) trained on the HAM10000 dataset ("Human Against Machine with 10000 training images") dataset. The model was trained using Google Colab's GPU resources for optimal performance.

### Dataset Information
- **Dataset**: HAM10000 (Human Against Machine with 10000 training images)
- **Source**: [Harvard Dataverse](https://doi.org/10.7910/DVN/DBW86T)
- **Classes**: 7 different types of skin lesions
  1. Actinic keratoses and intraepithelial carcinoma (akiec)
  2. Basal cell carcinoma (bcc)
  3. Benign keratosis-like lesions (bkl)
  4. Dermatofibroma (df)
  5. Melanoma (mel)
  6. Melanocytic nevi (nv)
  7. Vascular lesions (vasc)

### Model Architecture & Training
- Trained using Google Colab's GPU resources
- Built using transfer learning with a pre-trained model
- Implemented data augmentation to prevent overfitting
- Achieves high accuracy through extensive hyperparameter tuning
- Optimized for browser-based inference using TensorFlow.js

### Model Performance
- Validation Accuracy: ~85%
- Uses image augmentation for better generalization
- Optimized for real-time inference in web browsers
- Balanced handling of all skin lesion classes

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone [your-repo-url]
   cd [your-repo-name]
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Variables**
   Create a `.env` file in the root directory and add:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   ```

4. **Set up Supabase**
   - Create a new Supabase project
   - Run the migration scripts from the `supabase/migrations` folder
   - Update your environment variables with the new project credentials

## Running the Project

### Development Mode
```bash
npm run dev
```
This starts the development server at `http://localhost:5173`

### Production Build
```bash
npm run build
npm run preview
```

## Model Training

The CNN model was trained on Google Colab using the HAM10000 dataset. The training process and code can be found in the `train_medical_model.ipynb` notebook.

### Training Environment
- Platform: Google Colab (with GPU acceleration)
- Framework: TensorFlow 2.x with Keras
- Runtime: Python 3.x

### Training Process
1. Data preprocessing and augmentation
   - Image resizing to 224x224
   - Normalization
   - Augmentation (rotation, flip, zoom)
2. Transfer learning using pre-trained model
3. Fine-tuning on HAM10000 dataset
4. Model optimization and conversion to TensorFlow.js

To train the model yourself:
1. Open the notebook in Google Colab
2. Mount your Google Drive
3. Download the HAM10000 dataset
4. Run the training cells
5. Export the model to TensorFlow.js format

### Dataset Citation
```
Tschandl P., Rosendahl C. & Kittler H. The HAM10000 dataset, a large collection of multi-source dermatoscopic images of common pigmented skin lesions. Sci. Data 5, 180161 doi.10.1038/sdata.2018.161 (2018).
```

## Deployment

Refer to `README_DEPLOY.md` for detailed deployment instructions and options.

## Project Structure

```
├── public/
│   └── model/          # Trained CNN model files
├── src/
│   ├── components/     # React components
│   ├── lib/           # Utility functions
│   │   └── supabase.ts # Supabase client configuration
│   └── services/      # API and business logic services
│       ├── diagnosisService.ts  # Diagnosis related operations
│       └── hospitalService.ts   # Hospital finder operations
├── supabase/
│   └── migrations/    # SQL migrations for database schema
│       └── 20251022173613_create_diagnoses_tables.sql  # Database schema
└── train_medical_model.ipynb  # Model training notebook
```

## Security

- Model inference is done client-side for data privacy
- Secure database access through Supabase
- HTTPS enforced for all API calls
- No sensitive medical data stored without encryption

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details

## Acknowledgments

- TensorFlow team for the excellent ML tools
- Supabase team for the amazing backend service
- All contributors and supporters of the project

## Disclaimer

This application is not a substitute for professional medical advice. Always consult with a qualified healthcare provider for proper diagnosis and treatment of skin conditions.