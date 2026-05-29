import React, { useState } from 'react';
import { Crop } from '../types';
import { Sprout, Droplets, Calendar, MapPin, Trash2, Plus, Search, AlertCircle, HeartPulse, Check, Sparkles, Filter } from 'lucide-react';

interface CropMonitorProps {
  crops: Crop[];
  onAddCrop: (crop: Omit<Crop, 'id'>) => void;
  onUpdateCrop: (crop: Crop) => void;
  onDeleteCrop: (id: string) => void;
}

const SECTORS = ['North Field A', 'North Field B', 'East Terrace', 'South Hills', 'West Valley', 'Greenhouse 1', 'Greenhouse 2'];
const STATUSES = [
  { value: 'HEALTHY', label: 'Healthy', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'NEEDS_WATER', label: 'Needs Water', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { value: 'PEST_WARNING', label: 'Pest Warning', color: 'bg-red-50 text-red-700 border-red-200' },
  { value: 'READY_FOR_HARVEST', label: 'Ready for Harvest', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { value: 'STRESSED', label: 'Stressed', color: 'bg-purple-50 text-purple-700 border-purple-200' },
];

export default function CropMonitor({ crops, onAddCrop, onUpdateCrop, onDeleteCrop }: CropMonitorProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [newName, setNewName] = useState('');
  const [newVariety, setNewVariety] = useState('');
  const [newPlantedDate, setNewPlantedDate] = useState(new Date().toISOString().split('T')[0]);
  const [newHarvestDate, setNewHarvestDate] = useState('');
  const [newStatus, setNewStatus] = useState<Crop['healthStatus']>('HEALTHY');
  const [newMoisture, setNewMoisture] = useState(70);
  const [newSector, setNewSector] = useState(SECTORS[0]);
  const [newYield, setNewYield] = useState('0.0 tons/hectare');
  const [newNotes, setNewNotes] = useState('');

  // Irrigation Action
  const handleIrrigate = (crop: Crop) => {
    onUpdateCrop({
      ...crop,
      soilMoisture: 92,
      healthStatus: crop.healthStatus === 'NEEDS_WATER' ? 'HEALTHY' : crop.healthStatus,
      notes: `${crop.notes}\n[System Notice ${new Date().toLocaleDateString()}]: Automated irrigation cycle triggered. Moisture restored to 92%.`,
    });
  };

  // Treatment Action
  const handleTreatCrops = (crop: Crop) => {
    onUpdateCrop({
      ...crop,
      healthStatus: 'HEALTHY',
      notes: `${crop.notes}\n[System Notice ${new Date().toLocaleDateString()}]: Crop treated for pests. Status restored to Healthy.`,
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newVariety) return;

    // Calculate default harvest date (e.g. 90 days from planting) if empty
    let harvestDate = newHarvestDate;
    if (!harvestDate) {
      const pDate = new Date(newPlantedDate);
      pDate.setDate(pDate.getDate() + 90);
      harvestDate = pDate.toISOString().split('T')[0];
    }

    onAddCrop({
      name: newName,
      variety: newVariety,
      plantedDate: newPlantedDate,
      harvestExpectedDate: harvestDate,
      healthStatus: newStatus,
      soilMoisture: Number(newMoisture),
      fieldSector: newSector,
      currentYieldEst: newYield || 'N/A',
      notes: newNotes,
    });

    // Reset Form
    setNewName('');
    setNewVariety('');
    setNewPlantedDate(new Date().toISOString().split('T')[0]);
    setNewHarvestDate('');
    setNewStatus('HEALTHY');
    setNewMoisture(70);
    setNewSector(SECTORS[0]);
    setNewYield('1.5 tons/hectare');
    setNewNotes('');
    setShowAddForm(false);
  };

  const filteredCrops = crops.filter(crop => {
    const matchesSearch = crop.name.toLowerCase().includes(search.toLowerCase()) || 
                          crop.variety.toLowerCase().includes(search.toLowerCase()) ||
                          crop.fieldSector.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || crop.healthStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <Sprout className="w-5 h-5 text-emerald-600" />
            Crops Monitoring Dashboard
          </h2>
          <p className="text-xs text-gray-500 mt-1">Manage, water, and inspect health reports of current seasonal crops.</p>
        </div>
        
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition font-medium text-sm self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close panel' : 'Add New Crop'}
        </button>
      </div>

      {/* Add Crop Expandable Form */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-md animate-in fade-in slide-in-from-top-4 duration-200">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Register New Crop Plot
          </h3>
          <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Crop Name *</label>
              <input 
                type="text" 
                placeholder="e.g. Maize, Banana, Tomato"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Variety / Strain *</label>
              <input 
                type="text" 
                placeholder="e.g. Hybrid H-40, Roma"
                value={newVariety}
                onChange={e => setNewVariety(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Field Sector / Lot</label>
              <select 
                value={newSector}
                onChange={e => setNewSector(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              >
                {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Date Planted</label>
              <input 
                type="date"
                value={newPlantedDate}
                onChange={e => setNewPlantedDate(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Expected Harvest Date (Optional)</label>
              <input 
                type="date" 
                value={newHarvestDate}
                onChange={e => setNewHarvestDate(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                placeholder="Defaults to 90 days"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Yield Estimation</label>
              <input 
                type="text" 
                placeholder="e.g., 3.5 tons/hectare"
                value={newYield}
                onChange={e => setNewYield(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Initial Status</label>
              <select 
                value={newStatus}
                onChange={e => setNewStatus(e.target.value as Crop['healthStatus'])}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              >
                {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Soil Moisture ({newMoisture}%)</label>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={newMoisture}
                onChange={e => setNewMoisture(Number(e.target.value))}
                className="w-full accent-emerald-600 mt-2"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Field Health Notes</label>
              <textarea 
                rows={2}
                placeholder="Enter any additional crop observations, past warnings, fertilizer state..."
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div className="md:col-span-3 flex justify-end gap-3 mt-2">
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm rounded-lg transition font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg shadow-xs hover:shadow-sm transition font-medium cursor-pointer"
              >
                Register Plot
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search crop name, variety, or field..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full text-sm bg-white border border-gray-200 p-2.5 pl-10 rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
          />
        </div>
        
        <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-gray-200 self-start md:self-auto text-sm">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-semibold text-gray-500 mr-2">Status:</span>
          <select 
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="text-sm font-medium text-gray-700 bg-transparent focus:outline-hidden cursor-pointer"
          >
            <option value="ALL">All States</option>
            {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {/* Crops Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredCrops.length === 0 ? (
          <div className="col-span-1 lg:col-span-2 bg-white text-center py-12 px-4 rounded-2xl border border-gray-100 flex flex-col items-center justify-center">
            <AlertCircle className="w-10 h-10 text-gray-300 mb-2" />
            <span className="font-semibold text-gray-600 block">No crops found matching filters.</span>
            <span className="text-xs text-gray-400 mt-1">Try resetting the filter or registering a new crop block above.</span>
          </div>
        ) : (
          filteredCrops.map(crop => {
            const statusConfig = STATUSES.find(s => s.value === crop.healthStatus) || STATUSES[0];
            const plantedDateObj = new Date(crop.plantedDate);
            const today = new Date();
            const daysCount = Math.floor((today.getTime() - plantedDateObj.getTime()) / (1000 * 60 * 60 * 24));
            
            // Soil moisture color calculations
            let moistureBarColor = 'bg-emerald-500';
            let moistureTextColor = 'text-emerald-700';
            if (crop.soilMoisture < 35) {
              moistureBarColor = 'bg-red-500 animate-pulse';
              moistureTextColor = 'text-red-700 font-semibold';
            } else if (crop.soilMoisture < 60) {
              moistureBarColor = 'bg-amber-500';
              moistureTextColor = 'text-amber-700';
            }

            return (
              <div key={crop.id} className="bg-white rounded-2xl border border-gray-200 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between overflow-hidden">
                {/* Header of Card */}
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold shrink-0">
                        {crop.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 leading-tight">{crop.name}</h4>
                        <span className="text-xs text-gray-500 block mt-0.5">{crop.variety}</span>
                      </div>
                    </div>

                    <span className={`text-[11px] font-bold border rounded-full px-2.5 py-1 ${statusConfig.color}`}>
                      {statusConfig.label}
                    </span>
                  </div>

                  {/* Field sector & days tracking */}
                  <div className="grid grid-cols-2 gap-3 mt-4 text-[13px] text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">{crop.fieldSector}</span>
                    </div>
                    <div className="flex items-center gap-1.5 justify-end">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>{daysCount >= 0 ? `${daysCount} days active` : 'Planned'}</span>
                    </div>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-5 space-y-4 flex-1">
                  {/* Soil Moisture */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-gray-700 mb-1.5">
                      <span className="flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-blue-500" />
                        Soil Moisture
                      </span>
                      <span className={moistureTextColor}>{crop.soilMoisture}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${moistureBarColor}`} style={{ width: `${crop.soilMoisture}%` }}></div>
                    </div>
                  </div>

                  {/* Harvest prediction & yield info */}
                  <div className="flex justify-between items-center text-xs text-gray-600 py-1 bg-emerald-50/30 px-3 rounded-lg">
                    <span className="font-semibold">Expected Yield:</span>
                    <span className="font-medium text-gray-900">{crop.currentYieldEst}</span>
                  </div>

                  {/* Field Notes text area */}
                  {crop.notes && (
                    <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100 text-xs text-gray-700">
                      <span className="font-semibold block text-[11px] text-amber-800 uppercase tracking-wider mb-1">Notes:</span>
                      <p className="line-clamp-2 leading-relaxed whitespace-pre-wrap">{crop.notes}</p>
                    </div>
                  )}
                </div>

                {/* Actions footer */}
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onDeleteCrop(crop.id)}
                    className="p-2 border border-gray-200 hover:border-red-200 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition shrink-0 cursor-pointer"
                    title="Delete registration"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    {crop.healthStatus === 'PEST_WARNING' && (
                      <button
                        onClick={() => handleTreatCrops(crop)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition text-xs font-medium shadow-2xs cursor-pointer"
                      >
                        <HeartPulse className="w-3.5 h-3.5" />
                        Treat Pests
                      </button>
                    )}

                    <button
                      onClick={() => handleIrrigate(crop)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-xs font-medium shadow-2xs cursor-pointer"
                    >
                      <Droplets className="w-3.5 h-3.5" />
                      Irrigate Field
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
