import React, { useState } from 'react';
import { Reminder, Crop } from '../types';
import { Bell, BellOff, Volume2, Plus, Trash2, Clock, CalendarRange } from 'lucide-react';

interface ReminderPanelProps {
  reminders: Reminder[];
  crops: Crop[];
  onAddReminder: (reminder: Omit<Reminder, 'id'>) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Su' },
  { value: 1, label: 'Mo' },
  { value: 2, label: 'Tu' },
  { value: 3, label: 'We' },
  { value: 4, label: 'Th' },
  { value: 5, label: 'Fr' },
  { value: 6, label: 'Sa' },
];

export default function ReminderPanel({ reminders, crops, onAddReminder, onToggleReminder, onDeleteReminder }: ReminderPanelProps) {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('08:00');
  const [cropId, setCropId] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]); // weekdays default

  const handleDaySelect = (dayVal: number) => {
    if (selectedDays.includes(dayVal)) {
      setSelectedDays(selectedDays.filter(d => d !== dayVal));
    } else {
      setSelectedDays([...selectedDays, dayVal].sort());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || selectedDays.length === 0) return;

    onAddReminder({
      title,
      time,
      enabled: true,
      daysOfWeek: selectedDays,
      cropId: cropId || undefined
    });

    setTitle('');
    setTime('08:00');
    setCropId('');
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-5">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Bell className="w-5 h-5 text-emerald-600 animate-swing" />
          Farming Alerts & Alarms
        </h3>
        <span className="text-[10px] font-bold text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-full">
          {reminders.filter(r => r.enabled).length} Active
        </span>
      </div>

      {/* Form definition */}
      <form onSubmit={handleSubmit} className="bg-gray-50/50 p-4 rounded-xl border border-gray-100 space-y-3">
        <div>
          <label className="block text-[10.5px] font-bold text-gray-600 uppercase mb-1">Reminder Title *</label>
          <input 
            type="text" 
            placeholder="e.g. Check temperature sensor, Spray tomatoes"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10.5px] font-bold text-gray-600 uppercase mb-1">Alert Time *</label>
            <input 
              type="time"
              value={time}
              onChange={e => setTime(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              required
            />
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-gray-600 uppercase mb-1">Crop (Optional)</label>
            <select 
              value={cropId}
              onChange={e => setCropId(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden cursor-pointer"
            >
              <option value="">General</option>
              {crops.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Days selectors */}
        <div>
          <label className="block text-[10.5px] font-bold text-gray-600 uppercase mb-1">Repeat on Days</label>
          <div className="flex justify-between gap-1 bg-white p-1.5 rounded-lg border border-gray-200">
            {DAYS_OF_WEEK.map(d => {
              const active = selectedDays.includes(d.value);
              return (
                <button
                  type="button"
                  key={d.value}
                  onClick={() => handleDaySelect(d.value)}
                  className={`flex-1 text-center py-1 text-[11px] font-semibold rounded-md transition duration-150 cursor-pointer ${
                    active 
                      ? 'bg-emerald-600 text-white' 
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        <button 
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg p-2 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition duration-150 cursor-pointer"
        >
          <Clock className="w-3.5 h-3.5" />
          Set Active Clock Reminder
        </button>
      </form>

      {/* Reminder items */}
      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {reminders.length === 0 ? (
          <div className="py-8 text-center bg-gray-50/30 rounded-xl border border-dashed border-gray-200 text-xs text-gray-500">
            No active clock reminders. Create one above!
          </div>
        ) : (
          reminders.map(rem => {
            const crop = crops.find(c => c.id === rem.cropId);
            return (
              <div 
                key={rem.id} 
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                  rem.enabled 
                    ? 'bg-emerald-50/20 border-emerald-100 hover:border-emerald-200' 
                    : 'bg-gray-50/55 border-gray-150 opacity-60'
                }`}
              >
                <div className="min-w-0 flex items-start gap-3">
                  <button 
                    onClick={() => onToggleReminder(rem.id)}
                    className={`mt-1 shrink-0 cursor-pointer ${rem.enabled ? 'text-emerald-600' : 'text-gray-400'}`}
                    title={rem.enabled ? 'Mute' : 'Unmute'}
                  >
                    {rem.enabled ? (
                      <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse" />
                    ) : (
                      <BellOff className="w-4 h-4 text-gray-400" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <span className="text-xs font-medium text-gray-800 break-words block">{rem.title}</span>
                    
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-500">
                      <span className="font-bold text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded-sm flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        {rem.time}
                      </span>
                      {crop && (
                        <span className="bg-emerald-100/30 text-emerald-800 border border-emerald-100 px-1 py-0.5 rounded-sm">
                          {crop.name}
                        </span>
                      )}
                      <span className="truncate">
                        [{rem.daysOfWeek.map(d => DAYS_OF_WEEK.find(day => day.value === d)?.label).join(', ')}]
                      </span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => onDeleteReminder(rem.id)}
                  className="p-1 px-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-rose-50 transition shrink-0 cursor-pointer"
                  title="Remove Alarm"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
