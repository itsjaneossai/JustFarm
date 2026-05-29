import React, { useState, useEffect } from 'react';
import { CloudRain, CloudSun, Sun, Waves, Wind, Thermometer, MapPin, Sparkles, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

interface WeatherWidgetProps {
  crops: { name: string }[];
}

const PRESET_FARMS = [
  { name: 'Ibadan, Nigeria', temp: 29, humidity: 76, condition: 'Light Shower', rainProb: 65, windSpeed: 9 },
  { name: 'Kumasi, Ghana', temp: 28, humidity: 82, condition: 'Partly Cloudy', rainProb: 40, windSpeed: 10 },
  { name: 'Kano, Nigeria', temp: 36, humidity: 22, condition: 'Sunny & Dusty', rainProb: 5, windSpeed: 18 },
  { name: 'Thiès, Senegal', temp: 34, humidity: 35, condition: 'Dry Wind', rainProb: 10, windSpeed: 21 }
];

export default function WeatherWidget({ crops }: WeatherWidgetProps) {
  const [selectedFarm, setSelectedFarm] = useState(PRESET_FARMS[0]);
  const [customLocation, setCustomLocation] = useState('');
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [adviceData, setAdviceData] = useState<{ summary: string; alerts: string[] } | null>(null);
  const [errorAdvice, setErrorAdvice] = useState<string | null>(null);

  const fetchFarmAdvice = async (farm: typeof PRESET_FARMS[0]) => {
    setLoadingAdvice(true);
    setErrorAdvice(null);
    try {
      const response = await fetch('/api/weather-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: farm.name,
          temp: farm.temp,
          humidity: farm.humidity,
          condition: farm.condition,
          rainProb: farm.rainProb,
          crops: crops.map(c => c.name)
        })
      });

      if (!response.ok) {
        throw new Error("Unable to fetch personalized weather advice.");
      }

      const data = await response.json();
      setAdviceData({
        summary: data.summary || "Conditions are standard for field work.",
        alerts: Array.isArray(data.alerts) ? data.alerts : ["Proceed with normal agricultural calendar."]
      });
    } catch (e: any) {
      console.error(e);
      setErrorAdvice("Farming advisory offline. Using locally calculated field metrics.");
      // Fallback local alerts
      generateFallbackAdvice(farm);
    } finally {
      setLoadingAdvice(false);
    }
  };

  const generateFallbackAdvice = (farm: typeof PRESET_FARMS[0]) => {
    const alerts: string[] = [];
    let summary = "Mild and comfortable conditions. Great day for routine soil evaluation.";

    if (farm.rainProb > 40) {
      summary = "Rain imminent. Critical focus required on field runoff controls.";
      alerts.push("Irrigation Schedule: Suspend all irrigation cycles for the next 36 hours.");
      alerts.push("Fungicide Spraying: Delay scheduled spraying as rain will wash off compounds.");
      alerts.push("Drainage Inspection: Clear drainage pathways around vulnerable root zones.");
    } else if (farm.temp > 28) {
      summary = "High temperatures. Focus on midday transpiration management.";
      alerts.push("Watering schedule: Advance irrigation to early morning or late evening with 20% higher volume.");
      alerts.push("Livestock/Labor protection: Limit intense manual tasks between 11 AM - 3 PM.");
      alerts.push("Inspect greenhouse ventilation channels immediately.");
    } else {
      alerts.push("Routine Care: Optimal temperature and calm winds. Excellent for pesticide/fertilizer spraying.");
      alerts.push("Water check: Normal moisture readings. Irrigate sandier blocks regularly.");
      alerts.push("Soil aeration: Ideal conditions to aerate fields or implement mulch.");
    }

    setAdviceData({ summary, alerts });
  };

  useEffect(() => {
    fetchFarmAdvice(selectedFarm);
  }, [selectedFarm, crops.length]); // Re-evaluate if farm or list of crops changes

  const handleCustomSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLocation) return;
    
    // Generate simulated weather for a custom queried location
    const newSimulatedFarm = {
      name: customLocation,
      temp: Math.floor(Math.random() * 15) + 24, // 24 to 39°C
      humidity: Math.floor(Math.random() * 60) + 20, // 20 to 80%
      condition: Math.random() > 0.65 ? 'Sunny' : Math.random() > 0.35 ? 'Sunny & Dusty' : 'Light Shower',
      rainProb: Math.floor(Math.random() * 85) + 5,
      windSpeed: Math.floor(Math.random() * 25) + 8
    };

    setSelectedFarm(newSimulatedFarm);
    setCustomLocation('');
  };

  // Weather icon mapping
  const getWeatherIcon = (cond: string) => {
    const c = cond.toLowerCase();
    if (c.includes('sunny') || c.includes('dust') || c.includes('dry')) {
      return <Sun className="w-8 h-8 text-amber-500 animate-spin-slow" />;
    }
    if (c.includes('rain') || c.includes('shower') || c.includes('wet')) {
      return <CloudRain className="w-8 h-8 text-blue-500" />;
    }
    return <CloudSun className="w-8 h-8 text-gray-500" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Weather details panel */}
      <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-gray-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            Field Weather Center
          </div>

          <form onSubmit={handleCustomSearchSubmit} className="flex gap-2 mb-4">
            <input 
              type="text" 
              placeholder="Query other farm region..." 
              value={customLocation}
              onChange={e => setCustomLocation(e.target.value)}
              className="flex-1 text-xs border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
            />
            <button 
              type="submit" 
              className="text-xs px-3 bg-gray-900 hover:bg-gray-800 text-white font-medium rounded-lg shrink-0 cursor-pointer"
            >
              Set
            </button>
          </form>

          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-1.5 mb-5">
            {PRESET_FARMS.map(pf => (
              <button
                key={pf.name}
                onClick={() => setSelectedFarm(pf)}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition font-medium cursor-pointer ${
                  selectedFarm.name === pf.name 
                    ? 'bg-emerald-600 text-white border-emerald-600' 
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {pf.name.split(',')[0]}
              </button>
            ))}
          </div>

          {/* Temperature & Name */}
          <div className="text-center py-6 bg-gradient-to-br from-emerald-50/20 to-teal-50/20 rounded-2xl border border-gray-50 mb-4">
            <div className="flex justify-center mb-2">
              {getWeatherIcon(selectedFarm.condition)}
            </div>
            <div className="text-4xl font-extrabold text-gray-900 leading-none">
              {selectedFarm.temp}°C
            </div>
            <p className="text-sm font-semibold text-gray-700 mt-1">{selectedFarm.condition}</p>
            <div className="flex items-center justify-center gap-1 text-[11px] text-gray-500 mt-2">
              <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>{selectedFarm.name}</span>
            </div>
          </div>
        </div>

        {/* Metrics Footer */}
        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100 text-center">
          <div>
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block">Humidity</span>
            <span className="text-xs font-semibold text-gray-700 flex items-center justify-center gap-0.5 mt-0.5">
              <Waves className="w-3.5 h-3.5 text-blue-400" />
              {selectedFarm.humidity}%
            </span>
          </div>
          <div>
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block">Rain Prob</span>
            <span className="text-xs font-semibold text-gray-700 flex items-center justify-center gap-0.5 mt-0.5">
              <CloudRain className="w-3.5 h-3.5 text-blue-400" />
              {selectedFarm.rainProb}%
            </span>
          </div>
          <div>
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block">Wind</span>
            <span className="text-xs font-semibold text-gray-700 flex items-center justify-center gap-0.5 mt-0.5">
              <Wind className="w-3.5 h-3.5 text-blue-400" />
              {selectedFarm.windSpeed} km/h
            </span>
          </div>
        </div>
      </div>

      {/* Agronomist smart advisor advice panel */}
      <div className="lg:col-span-2 bg-slate-900 text-white p-5 rounded-2xl flex flex-col justify-between border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
              <h3 className="text-sm font-semibold text-slate-100 tracking-tight">AI Weather Agronomist Advisor</h3>
            </div>
            <button
              onClick={() => fetchFarmAdvice(selectedFarm)}
              className="p-1 px-2 border border-slate-700 text-slate-400 hover:text-white rounded-lg transition text-[11px] font-medium flex items-center gap-1 cursor-pointer"
              title="Recalculate advice"
            >
              <RefreshCw className="w-3 h-3" />
              Re-Assess
            </button>
          </div>

          {loadingAdvice ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <RefreshCw className="w-7 h-7 text-emerald-400 animate-spin" />
              <div>
                <span className="text-xs font-medium text-slate-300 block">Analyzing meteorological impacts on crop health...</span>
                <span className="text-[10px] text-slate-500 mt-1">Cross referencing conditions for {crops.length} registered crops</span>
              </div>
            </div>
          ) : errorAdvice ? (
            <div className="mb-4 bg-amber-950/40 border border-amber-800 text-amber-200 text-xs p-3 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">{errorAdvice}</span>
                <p className="opacity-80 mt-1">Showing calculated predictive guidelines for your location.</p>
              </div>
            </div>
          ) : null}

          {!loadingAdvice && adviceData && (
            <div className="space-y-4">
              {/* Daily field statement */}
              <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">Field Advice Summary:</span>
                <p className="text-sm italic text-slate-200 leading-relaxed font-serif">
                  "{adviceData.summary}"
                </p>
              </div>

              {/* Actionable items */}
              <div>
                <span className="text-[10.5px] font-bold text-amber-400 uppercase tracking-wider block mb-2.5">Critical Field Calendars & Risks:</span>
                <div className="space-y-2">
                  {adviceData.alerts.map((alert, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300 leading-normal bg-slate-800/20 p-2.5 rounded-lg border border-slate-800">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2"></div>
                      <span>{alert}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-800 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-400">
          <span>Active check against registered plots: <strong className="text-slate-200">{crops.length ? crops.map(c=>c.name).join(', ') : 'None Registered'}</strong></span>
          <span className="opacity-80 flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-400" />
            Advice Updated
          </span>
        </div>
      </div>

    </div>
  );
}
