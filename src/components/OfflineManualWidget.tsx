import React, { useState } from 'react';
import { Book, ShieldAlert, WifiOff, CornerDownRight, CheckCircle, Calculator, Info } from 'lucide-react';

interface DiagnosticResult {
  title: string;
  cause: string;
  severity: 'Low' | 'Medium' | 'High';
  remedy: string;
  biologicalAction: string;
}

const CROP_DIAGNOSTICS: Record<string, Record<string, Record<string, DiagnosticResult>>> = {
  Cassava: {
    Leaves: {
      'Yellow/Green Mosaic Patterns': {
        title: 'Cassava Mosaic Disease (CMD)',
        cause: 'Whiteflies (Bemisia tabaci) transmitting geminiviruses.',
        severity: 'High',
        remedy: 'Destroy and burn infected plants soon to prevent insect spread. For future plantings, strictly use disease-resistant stem cuttings from licensed local West African extension offices (like IITA cuttings).',
        biologicalAction: 'Traditional crop separation: Spray diluted soap solution or clay dust on clean plants to deter whitefly landings.'
      },
      'Spotted Brown/Black Lesions': {
        title: 'Cassava Brown Leaf Spot',
        cause: 'Fungal infection (Passalora henningsii) accelerated by high tropical humidity.',
        severity: 'Medium',
        remedy: 'Prune infected lower foliage immediately to increase raw cross-ventilation in the canopy blocks. Apply mulch around cassava bases.',
        biologicalAction: 'Traditional Remedy: Combine 1 cup of wood ash with 1 litre of clean rainwater. Filter, then spray on developing foliage as an alkaline protective barrier.'
      },
      'Wilt & Drooping': {
        title: 'Water Infliction or Root Solum Dryness',
        cause: 'Severe localized dry spelling without mulch protective ground layers.',
        severity: 'Medium',
        remedy: 'Ensure heavy surface weeding to eliminate resource competition. Lay tall savannah grass or palm fronds on raw ridges to shade the rhizosphere.',
        biologicalAction: 'Hydration protection: Add compost surrounding the stem base to seal in ground moisture.'
      }
    },
    Stem: {
      'White Powdery Deposits': {
        title: 'White Peach Scale or Mealybug Clusters',
        cause: 'Sucking insect pest infestations during early dry spells.',
        severity: 'Medium',
        remedy: 'Manually brush off scale using local fiber sponges dipped in soapy water. Severely encrusted stems must be discarded.',
        biologicalAction: 'Biological Wash: Prepare 50g garlic cloves crushed in soapy warm water; spray the residue directly onto infected stem node angles.'
      }
    }
  },
  Maize: {
    Leaves: {
      'Insect holes & Sawdust-like Frass': {
        title: 'Fall Armyworm Infestation (Spodoptera frugiperda)',
        cause: 'Lepidopteran larvae feeding aggressively inside whorls.',
        severity: 'High',
        remedy: 'Manually inspect crop whorls in the early morning and crush larvae. Apply dry, clean river sand or wood ash directly inside the whorl to suffocate caterpillars.',
        biologicalAction: 'Organic spray: Apply neem seed extract solution (50ml pure neem extract + 10ml liquid local soap in 5L water) directly into crop crowns every 5 days.'
      },
      'Yellow stripes from base to tip': {
        title: 'Maize Downy Mildew',
        cause: 'Fungal spores stimulated by high morning fog and saturated soils.',
        severity: 'High',
        remedy: 'Rogue (uproot) infected plants immediately. Secure proper drainage ditches around the field block to lower immediate soil waterlogging.',
        biologicalAction: 'Crop protection: Intercrop maize with legumes (e.g. Cowpeas or Pigeon peas) to act as natural fungal spores dispersal barriers.'
      }
    }
  },
  Cocoa: {
    Pods: {
      'Black/Dark Brown soft spots': {
        title: 'Black Pod Disease (Phytophthora megakarya)',
        cause: 'Water mold fungus thriving in cool, heavily shaded cocoa canopies.',
        severity: 'High',
        remedy: 'Harvest infected black pods immediately and bury them far from the cocoa orchard. Prune low-hanging forest shade branches to allow direct sunlight onto the cocoa stems.',
        biologicalAction: 'Canopy ventilation: Keep orchard weeded to reduce ground-level relative humidity below 80%.'
      }
    }
  },
  Yams: {
    Leaves: {
      'Black spots & Wilted shoot tips': {
        title: 'Yam Anthracnose Disease',
        cause: 'Aggressive fungal spores accelerated by intense onset of wet seasons.',
        severity: 'High',
        remedy: 'Do not damage emerging yam vines during weeding. Prune affected vine branches using shears disinfected with wood-fire ember heat.',
        biologicalAction: 'Biological Prevention: Spray local seaweed or fermented compost tea to boost plant structural immunity prior to key seasonal rains.'
      }
    }
  }
};

const SPORE_CALCULATOR_CROPS = [
  { name: 'Cassava Stems', spaceBetweenRidges: 1.0, spaceBetweenPlants: 1.0, popPerHectare: 10000 },
  { name: 'Maize Grains', spaceBetweenRidges: 0.75, spaceBetweenPlants: 0.25, popPerHectare: 53333 },
  { name: 'Yam Tubers', spaceBetweenRidges: 1.0, spaceBetweenPlants: 1.0, popPerHectare: 10000 },
  { name: 'Cowpea Seeds', spaceBetweenRidges: 0.75, spaceBetweenPlants: 0.20, popPerHectare: 66666 }
];

export default function OfflineManualWidget() {
  const [selectedCrop, setSelectedCrop] = useState<string>('Cassava');
  const [selectedArea, setSelectedArea] = useState<string>('Leaves');
  const [selectedSymptom, setSelectedSymptom] = useState<string>('');

  // Diagnostic states
  const cropAreas = CROP_DIAGNOSTICS[selectedCrop] ? Object.keys(CROP_DIAGNOSTICS[selectedCrop]) : [];
  const symptoms = (CROP_DIAGNOSTICS[selectedCrop] && CROP_DIAGNOSTICS[selectedCrop][selectedArea]) 
    ? Object.keys(CROP_DIAGNOSTICS[selectedCrop][selectedArea]) 
    : [];

  const diagnosticResult: DiagnosticResult | null = (CROP_DIAGNOSTICS[selectedCrop]?.[selectedArea]?.[selectedSymptom]) || null;

  // Spacing Calculator states
  const [calcCropIndex, setCalcCropIndex] = useState<number>(0);
  const [fieldAreaHectares, setFieldAreaHectares] = useState<number>(1.0);

  const activeCalcCrop = SPORE_CALCULATOR_CROPS[calcCropIndex];
  const calculatedPopulation = Math.round(activeCalcCrop.popPerHectare * fieldAreaHectares);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
      
      {/* Offline Header Alert */}
      <div className="bg-slate-900 border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-800 text-amber-500 flex items-center justify-center border border-amber-500/30">
            <WifiOff className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              West African Field Advisory Playbook
              <span className="text-[9.5px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.2 rounded-sm uppercase tracking-wide">
                Offline Native
              </span>
            </h4>
            <span className="text-[10px] text-gray-400 block mt-0.5">Loads instantly in the field — No internet subscription needed</span>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        
        {/* Playbook Description */}
        <div className="text-[11px] text-gray-500 bg-gray-50 p-4 rounded-xl border border-gray-150 leading-relaxed">
          <strong className="text-gray-800">Close the Extension Gap:</strong> This is an integrated zero-data, completely offline expert advisory tool. It provides smallholder farmers operating outside cellular coverage maps with organic, traditional remedies and climate-smart formulas based on peer-reviewed guidelines.
        </div>

        {/* Diagnostic Tree Layout */}
        <div className="space-y-4">
          <span className="text-[10.5px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-emerald-600" />
            Zero-Data Crop Stress Diagnostic Checker
          </span>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Target Crop</label>
              <select
                value={selectedCrop}
                onChange={(e) => {
                  setSelectedCrop(e.target.value);
                  setSelectedArea('Leaves');
                  setSelectedSymptom('');
                }}
                className="w-full text-xs font-semibold bg-white border border-gray-200 rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden cursor-pointer"
              >
                {Object.keys(CROP_DIAGNOSTICS).map(cName => (
                  <option key={cName} value={cName}>{cName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Affected Stem/Area</label>
              <select
                value={selectedArea}
                onChange={(e) => {
                  setSelectedArea(e.target.value);
                  setSelectedSymptom('');
                }}
                className="w-full text-xs font-semibold bg-white border border-gray-200 rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden cursor-pointer"
              >
                {cropAreas.map(areaName => (
                  <option key={areaName} value={areaName}>{areaName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Observed Symptom</label>
              <select
                value={selectedSymptom}
                onChange={(e) => setSelectedSymptom(e.target.value)}
                className="w-full text-xs font-semibold bg-white border border-gray-200 rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden cursor-pointer"
              >
                <option value="">-- Choose Symptom --</option>
                {symptoms.map(symp => (
                  <option key={symp} value={symp}>{symp}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Diagnostic Result Output */}
          {diagnosticResult ? (
            <div className="bg-emerald-50/20 border border-emerald-100 rounded-xl p-4.5 space-y-3.5 animate-in fade-in duration-300">
              <div className="flex items-start justify-between gap-3 border-b border-emerald-100/30 pb-2.5">
                <div>
                  <h5 className="text-xs font-bold text-gray-950 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Detected: {diagnosticResult.title}
                  </h5>
                  <p className="text-[10.5px] text-gray-600 mt-1">
                    <span className="font-semibold text-gray-700">Underlying Cause: </span>{diagnosticResult.cause}
                  </p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide ${
                  diagnosticResult.severity === 'High' 
                    ? 'bg-rose-100 text-rose-800' 
                    : diagnosticResult.severity === 'Medium' 
                    ? 'bg-amber-100 text-amber-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {diagnosticResult.severity} Threat
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-3 rounded-lg border border-gray-150">
                  <span className="text-[9.5px] uppercase font-bold text-gray-400 tracking-wider block mb-1">
                    Immediate Mechanical Treatment
                  </span>
                  <p className="text-[11px] text-gray-700 leading-relaxed">
                    {diagnosticResult.remedy}
                  </p>
                </div>

                <div className="bg-emerald-600/5 p-3 rounded-lg border border-emerald-100">
                  <span className="text-[9.5px] uppercase font-bold text-emerald-800 tracking-wider block mb-1">
                    Local Biological & Organic Remedy
                  </span>
                  <p className="text-[11px] text-emerald-950 leading-relaxed font-medium">
                    {diagnosticResult.biologicalAction}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center border border-dashed border-gray-200 rounded-xl bg-gray-50/20 text-gray-400 text-[11px] flex flex-col items-center justify-center">
              <Book className="w-7 h-7 text-gray-300 mb-1.5" />
              <span>Select symptoms to view localized, low-cost remedial checklists instantly.</span>
            </div>
          )}
        </div>

        {/* Offline Math Calculators for Sowing Density */}
        <div className="border-t border-gray-100 pt-5 space-y-4">
          <span className="text-[10.5px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1.5">
            <Calculator className="w-4 h-4 text-emerald-600" />
            Field Planting Density / Seed Sowing Calculator
          </span>

          <div className="bg-slate-50 p-4 rounded-xl border border-gray-150 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Select Sowing Target</label>
                <select
                  value={calcCropIndex}
                  onChange={(e) => setCalcCropIndex(Number(e.target.value))}
                  className="w-full text-xs font-semibold bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {SPORE_CALCULATOR_CROPS.map((crop, idx) => (
                    <option key={crop.name} value={idx}>{crop.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Field Block Size (Hectares)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="100"
                  value={fieldAreaHectares}
                  onChange={(e) => setFieldAreaHectares(Math.max(0.1, Number(e.target.value)))}
                  className="w-full text-xs font-semibold bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Results */}
            <div className="bg-white p-3.5 rounded-lg border border-gray-250 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-sm">
                  Recommended spacing matrix
                </span>
                <p className="text-[11px] text-gray-600 mt-2.5">
                  Ridge to Ridge: <strong className="text-gray-950">{activeCalcCrop.spaceBetweenRidges} metres</strong>
                </p>
                <p className="text-[11px] text-gray-600 mt-1">
                  Plant to Plant: <strong className="text-gray-950">{activeCalcCrop.spaceBetweenPlants} metres</strong>
                </p>
              </div>

              <div className="sm:text-right">
                <span className="text-[9.5px] uppercase font-bold text-gray-400">Total Seed / Cutting Stock Required</span>
                <p className="text-lg font-bold text-emerald-700 mt-0.5">
                  {calculatedPopulation.toLocaleString()} units
                </p>
                <span className="text-[9px] text-gray-400 block mt-0.5">Perfect density to protect moisture canopies</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
