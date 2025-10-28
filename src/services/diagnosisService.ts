import { supabase, Diagnosis } from '../lib/supabase';

interface SkinCondition {
  name: string;
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  recommendations: string[];
  keywords: string[];
}

const skinConditions: SkinCondition[] = [
  {
    name: 'Eczema (Atopic Dermatitis)',
    severity: 'moderate',
    description: 'A chronic inflammatory skin condition characterized by dry, itchy, and inflamed skin patches.',
    recommendations: [
      'Apply moisturizer regularly to keep skin hydrated',
      'Avoid known triggers (harsh soaps, stress, allergens)',
      'Use prescribed topical corticosteroids as directed',
      'Take lukewarm baths with colloidal oatmeal',
      'Consult a dermatologist for personalized treatment plan'
    ],
    keywords: ['red', 'dry', 'itchy', 'patch', 'rough']
  },
  {
    name: 'Psoriasis',
    severity: 'moderate',
    description: 'An autoimmune condition causing rapid skin cell buildup, resulting in thick, scaly patches.',
    recommendations: [
      'Apply topical treatments (corticosteroids, vitamin D analogues)',
      'Use moisturizers to reduce scaling and dryness',
      'Get regular sun exposure (with caution)',
      'Consider phototherapy under medical supervision',
      'Manage stress levels and maintain healthy lifestyle'
    ],
    keywords: ['scale', 'thick', 'silver', 'plaque', 'red']
  },
  {
    name: 'Acne Vulgaris',
    severity: 'mild',
    description: 'A common skin condition caused by clogged hair follicles with oil and dead skin cells.',
    recommendations: [
      'Wash face twice daily with gentle cleanser',
      'Use non-comedogenic skincare products',
      'Apply benzoyl peroxide or salicylic acid treatments',
      'Avoid picking or squeezing pimples',
      'Consult dermatologist for persistent or severe acne'
    ],
    keywords: ['pimple', 'blackhead', 'whitehead', 'oily', 'bump']
  },
  {
    name: 'Melanoma (Warning)',
    severity: 'severe',
    description: 'A serious form of skin cancer that develops in melanocytes. REQUIRES IMMEDIATE MEDICAL ATTENTION.',
    recommendations: [
      'URGENT: Schedule immediate appointment with dermatologist',
      'Do not delay seeking professional medical evaluation',
      'Avoid sun exposure and use high SPF sunscreen',
      'Monitor any changes in size, shape, or color',
      'Early detection is critical for successful treatment'
    ],
    keywords: ['dark', 'irregular', 'asymmetric', 'border', 'large']
  },
  {
    name: 'Contact Dermatitis',
    severity: 'mild',
    description: 'A red, itchy rash caused by direct contact with a substance or allergic reaction.',
    recommendations: [
      'Identify and avoid the triggering substance',
      'Wash affected area with mild soap and water',
      'Apply cool, wet compresses to reduce itching',
      'Use over-the-counter hydrocortisone cream',
      'Take antihistamines for severe itching'
    ],
    keywords: ['rash', 'red', 'itchy', 'reaction', 'irritated']
  },
  {
    name: 'Rosacea',
    severity: 'moderate',
    description: 'A chronic inflammatory condition causing facial redness and visible blood vessels.',
    recommendations: [
      'Avoid triggers (spicy foods, alcohol, hot beverages)',
      'Use gentle, fragrance-free skincare products',
      'Apply sunscreen daily (SPF 30 or higher)',
      'Consider prescription topical medications',
      'Laser therapy may help reduce visible blood vessels'
    ],
    keywords: ['red', 'flush', 'facial', 'blood vessel', 'cheek']
  },
  {
    name: 'Fungal Infection (Ringworm)',
    severity: 'mild',
    description: 'A common fungal infection causing a red, circular, itchy rash with clear center.',
    recommendations: [
      'Apply over-the-counter antifungal cream',
      'Keep affected area clean and dry',
      'Avoid sharing personal items (towels, clothing)',
      'Wash hands frequently',
      'See doctor if rash spreads or doesn\'t improve in 2 weeks'
    ],
    keywords: ['ring', 'circular', 'red', 'scaly', 'edge']
  },
  {
    name: 'Seborrheic Dermatitis',
    severity: 'mild',
    description: 'A common skin condition that mainly affects the scalp, causing scaly patches and redness.',
    recommendations: [
      'Use medicated shampoos with ketoconazole or selenium sulfide',
      'Apply antifungal creams or corticosteroids as prescribed',
      'Wash affected areas regularly',
      'Manage stress levels',
      'Increase omega-3 fatty acids in diet'
    ],
    keywords: ['flaky', 'oily', 'scalp', 'dandruff', 'yellow']
  }
];

export async function analyzeSkinCondition(imageDataUrl: string): Promise<Diagnosis> {
  // Try to run a real model in the browser using TFJS if available.
  // If anything goes wrong (model missing, load error, runtime error),
  // fall back to the previous mock/random behavior so the app remains functional.

  // Path where the TFJS model should be served from. Recommendation: move
  // your `model.json` and weight files into `public/model/` so they are
  // available at `/model/model.json` when the dev server or production
  // build runs.
  const MODEL_URL = '/model/model.json';

  try {
    // Dynamically import TFJS so we don't add the dependency cost unless used.
    // Make sure `npm i @tensorflow/tfjs` is run in the project and the model
    // files are placed under `public/model/` as noted above.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const tf: typeof import('@tensorflow/tfjs') = await import('@tensorflow/tfjs');

    await tf.ready();

    // Before letting TFJS attempt to load the model, do a quick fetch of
    // model.json and validate weight shard files so we can provide a
    // clearer error message if files are missing or not served.
    const modelResp = await fetch(MODEL_URL, { method: 'GET' });
    if (!modelResp.ok) {
      throw new Error(`MODEL_NOT_AVAILABLE: Failed to fetch model manifest at ${MODEL_URL} (status ${modelResp.status})`);
    }

    const modelJson = await modelResp.json();
    // weightsManifest is an array; collect shard paths and verify they are
    // reachable. The paths are relative to the directory containing model.json.
    const manifest = modelJson.weightsManifest;
  const modelDir = MODEL_URL.substring(0, MODEL_URL.lastIndexOf('/') + 1);
    if (Array.isArray(manifest)) {
      const missing: string[] = [];
      for (const group of manifest) {
        if (Array.isArray(group.paths)) {
          for (const p of group.paths) {
            const shardUrl = modelDir + p;
            try {
              const r = await fetch(shardUrl, { method: 'HEAD' });
              if (!r.ok) missing.push(shardUrl + ` (status ${r.status})`);
            } catch (e) {
              missing.push(shardUrl + ` (network error)`);
            }
          }
        }
      }
      if (missing.length > 0) {
        throw new Error(`MODEL_NOT_AVAILABLE: Missing or unreachable weight shards: ${missing.join(', ')}`);
      }
    }

    // Attempt to load the model from the public path.
    const model = await tf.loadLayersModel(MODEL_URL);

  // Preprocess the DataURL into a tensor compatible with the model.
  // The converted model specifies an input shape of [null, 128, 128, 3],
  // so use 128 here. If you convert a different model, update INPUT_SIZE.
  const INPUT_SIZE = 128;

    const img = await loadImage(imageDataUrl);
    const canvas = document.createElement('canvas');
    canvas.width = INPUT_SIZE;
    canvas.height = INPUT_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context for preprocessing');

    // Draw the image scaled to the model input size. This preserves aspect
    // ratio by covering the canvas (could change to fit if desired).
    ctx.drawImage(img, 0, 0, INPUT_SIZE, INPUT_SIZE);

    // Convert pixels to tensor, normalize to [0,1]. Adjust normalization if
    // your model expects [-1,1] or other range.
    const input = tf.browser.fromPixels(canvas).toFloat().div(255).expandDims(0);

    // Run prediction
    const logits = model.predict(input) as import('@tensorflow/tfjs').Tensor;

    // If model output is logits, apply softmax to get probabilities; if it
    // already returns probabilities this will still work (softmax of probs
    // will normalize, but usually logits are returned).
    let probs = logits;
    try {
      probs = tf.softmax(logits) as typeof logits;
    } catch (e) {
      // if softmax fails, continue with logits (not ideal but safe fallback)
    }


    const probsArr = (await probs.data()) as Float32Array;

    // Map model output indices to our skinConditions array order. The simplest
    // approach: make sure the model was trained with labels in the same order
    // as `skinConditions`. If not, provide a `labels.json` that maps indices to
    // names. We'll validate output length to fail fast if there's a mismatch.
    // Try to load an explicit labels mapping from public/model/labels.json
    // which should contain an array of label names in the same order as
    // the model output. If it's not present, fall back to the
    // skinConditions array names.
    let labels: string[] = skinConditions.map(c => c.name);
    try {
      const labelsUrl = modelDir + 'labels.json';
      const labelsResp = await fetch(labelsUrl, { method: 'GET' });
      if (labelsResp.ok) {
        const parsed = await labelsResp.json();
        if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'string')) {
          labels = parsed as string[];
        }
      }
    } catch (e) {
      // ignore and use default labels from skinConditions
    }

    // Debugging: log model input/output shapes to the console so it's easy to
    // see what's expected at runtime (open browser devtools -> Console).
    try {
      // model.inputs and model.outputs are available for LayersModel
      // and contain shape information.
      // eslint-disable-next-line no-console
      console.info('Loaded model input shape:', (model as any).inputs?.[0]?.shape);
      // eslint-disable-next-line no-console
      console.info('Loaded model output shape:', (model as any).outputs?.[0]?.shape);
    } catch (e) {
      // ignore logging errors
    }

    // Ensure the model output size matches our label list length.
    if (probsArr.length !== labels.length) {
      throw new Error(`MODEL_NOT_AVAILABLE: model output length (${probsArr.length}) does not match labels length (${labels.length}). Update your labels or retrain/convert the model to match.`);
    }

    // Find top prediction
    let topIndex = 0;
    for (let i = 1; i < probsArr.length; i++) {
      if (probsArr[i] > probsArr[topIndex]) topIndex = i;
    }

    const confidence = Math.round(probsArr[topIndex] * 10000) / 100; // percent with 2 decimals
    const predictedName = labels[topIndex] ?? 'Unknown Condition';

    // Find metadata from skinConditions or create a default.
    const matched = skinConditions.find(c => c.name === predictedName) ?? {
      name: predictedName,
      severity: 'moderate' as const,
      description: 'No description available for this label.',
      recommendations: ['Consult a medical professional for accurate diagnosis.'],
      keywords: [] as string[]
    };

    // Save result to Supabase (same as before) and return
    const { data, error } = await supabase
      .from('diagnoses')
      .insert({
        image_url: imageDataUrl,
        disease_name: matched.name,
        confidence: confidence,
        severity: matched.severity,
        description: matched.description,
        recommendations: matched.recommendations
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save diagnosis: ${error.message}`);
    }

    // Dispose tensors to free memory
    try {
      input.dispose();
      if (logits.dispose) logits.dispose();
      if (probs.dispose && probs !== logits) probs.dispose();
    } catch (e) {
      // ignore dispose errors
    }

    return data as Diagnosis;
  } catch (err: any) {
    // If the model cannot be loaded or inference fails, attempt a
    // conservative heuristic fallback that inspects the image pixels and
    // returns a low-confidence prediction. This keeps the app usable when
    // TFJS is unavailable, but the result should be treated as a guess.
    console.warn('Model inference failed or model not found, using heuristic fallback:', err);

    try {
      const fallback = await heuristicPredictFromImage(imageDataUrl);

      // Save fallback result to Supabase (marking lower confidence)
      const { data, error } = await supabase
        .from('diagnoses')
        .insert({
          image_url: imageDataUrl,
          disease_name: fallback.name,
          confidence: fallback.confidence,
          severity: fallback.severity,
          description: fallback.description,
          recommendations: fallback.recommendations
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to save fallback diagnosis: ${error.message}`);
      }

      return data as Diagnosis;
    } catch (fallbackErr: any) {
      // If fallback also fails, surface a clear error for the UI to show.
      console.error('Heuristic fallback failed:', fallbackErr);
      throw new Error(`MODEL_NOT_AVAILABLE: ${err?.message ?? String(err)}; fallback: ${fallbackErr?.message ?? String(fallbackErr)}`);
    }
  }
}

// Helper: load an image element from a data URL
function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for preprocessing'));
    img.src = dataUrl;
  });
}

// Heuristic fallback: analyze basic color/texture cues from the image and
// map them to the closest condition in `skinConditions`. This is a simple
// conservative guess used only when the TFJS model fails to load or run.
async function heuristicPredictFromImage(imageDataUrl: string) {
  const INPUT_SIZE = 128;
  const img = await loadImage(imageDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = INPUT_SIZE;
  canvas.height = INPUT_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get canvas context for heuristic');
  ctx.drawImage(img, 0, 0, INPUT_SIZE, INPUT_SIZE);

  const imgData = ctx.getImageData(0, 0, INPUT_SIZE, INPUT_SIZE).data;
  let rSum = 0, gSum = 0, bSum = 0;
  const grayVals: number[] = [];
  for (let i = 0; i < imgData.length; i += 4) {
    const r = imgData[i];
    const g = imgData[i + 1];
    const b = imgData[i + 2];
    rSum += r;
    gSum += g;
    bSum += b;
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    grayVals.push(gray);
  }

  const pxCount = grayVals.length;
  const avgR = rSum / pxCount;
  const avgG = gSum / pxCount;
  const avgB = bSum / pxCount;
  const avgGray = grayVals.reduce((a, b) => a + b, 0) / pxCount;
  const variance = grayVals.reduce((a, b) => a + (b - avgGray) ** 2, 0) / pxCount;
  const stddev = Math.sqrt(variance);

  // Features normalized to roughly 0..1 ranges
  const darkness = Math.max(0, Math.min(1, 1 - avgGray / 255));
  const redBias = Math.max(0, (avgR - (avgG + avgB) / 2) / 255);
  const texture = Math.max(0, Math.min(1, stddev / 80));

  // Score each condition by matching its keywords to simple image cues
  const scores: { cond: typeof skinConditions[number]; score: number }[] = [];
  for (const cond of skinConditions) {
    let s = 0.05; // base
    for (const kw of cond.keywords) {
      const k = kw.toLowerCase();
      if (k.includes('dark') || k.includes('irregular')) s += darkness * 1.5;
      if (k.includes('red') || k.includes('inflamed') || k.includes('blood') || k.includes('flush')) s += redBias * 1.6;
      if (k.includes('scaly') || k.includes('flaky') || k.includes('scale') || k.includes('rough')) s += texture * 1.4;
      if (k.includes('pimple') || k.includes('bump') || k.includes('oily')) s += Math.max(0, (avgGray < 200 ? 0.2 : 0));
      if (k.includes('ring') || k.includes('circular')) s += (texture > 0.35 ? 0.3 : 0);
    }
    // Slight boost for common benign class 'Melanocytic Nevi' when image is not very dark/red/texture
    if (cond.name.toLowerCase().includes('nev') || cond.name.toLowerCase().includes('nevi')) {
      const benignBoost = (1 - Math.max(darkness, redBias, texture)) * 0.5;
      s += benignBoost;
    }
    scores.push({ cond, score: s });
  }

  scores.sort((a, b) => b.score - a.score);
  const top = scores[0];
  const normMax = scores[0].score + (scores[1]?.score ?? 0);
  // Produce a conservative confidence (0..100)
  const raw = top.score / (normMax || top.score);
  const confidence = Math.round((Math.max(0.2, Math.min(0.6, raw)) * 100) * 100) / 100; // keep 20-60% range

  return {
    name: top.cond.name,
    confidence,
    severity: top.cond.severity,
    description: `Heuristic fallback prediction (low confidence). Features: darkness=${darkness.toFixed(2)}, redBias=${redBias.toFixed(2)}, texture=${texture.toFixed(2)}`,
    recommendations: top.cond.recommendations
  };
}

export async function getDiagnosisHistory(limit: number = 10): Promise<Diagnosis[]> {
  const { data, error } = await supabase
    .from('diagnoses')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch history: ${error.message}`);
  }

  return data as Diagnosis[];
}
