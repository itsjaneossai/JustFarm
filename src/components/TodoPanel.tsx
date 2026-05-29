import React, { useState } from 'react';
import { Task, Crop } from '../types';
import { CheckSquare, Square, Trash2, Plus, Calendar, AlertTriangle, ListTodo } from 'lucide-react';

interface TodoPanelProps {
  tasks: Task[];
  crops: Crop[];
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export default function TodoPanel({ tasks, crops, onAddTask, onToggleTask, onDeleteTask }: TodoPanelProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('MEDIUM');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [cropId, setCropId] = useState('');
  const [notes, setNotes] = useState('');

  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    onAddTask({
      title,
      priority,
      dueDate,
      cropId: cropId || undefined,
      notes: notes || undefined,
      completed: false,
    });

    setTitle('');
    setPriority('MEDIUM');
    setDueDate(new Date().toISOString().split('T')[0]);
    setCropId('');
    setNotes('');
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'ACTIVE') return !task.completed;
    if (filter === 'COMPLETED') return task.completed;
    return true;
  });

  const getPriorityBadgeColor = (p: Task['priority']) => {
    switch (p) {
      case 'HIGH': return 'bg-rose-50 border-rose-200 text-rose-700 font-bold';
      case 'MEDIUM': return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'LOW': return 'bg-slate-50 border-slate-200 text-slate-700';
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-5">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <ListTodo className="w-5 h-5 text-emerald-600" />
          Field Tasks Checklist
        </h3>
        <div className="flex gap-1 text-[11px] font-semibold bg-gray-50 p-1 rounded-lg border border-gray-100">
          {(['ALL', 'ACTIVE', 'COMPLETED'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                filter === tab ? 'bg-white text-emerald-700 shadow-2xs' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Add Task Form */}
      <form onSubmit={handleSubmit} className="bg-gray-50/50 p-4 rounded-xl border border-gray-100 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[10.5px] font-bold text-gray-600 uppercase mb-1">Task description *</label>
            <input 
              type="text" 
              placeholder="e.g. Apply NPK fertilizer, Check for aphids"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              required
            />
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-gray-600 uppercase mb-1">Target Crop Plot (Optional)</label>
            <select 
              value={cropId}
              onChange={e => setCropId(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden cursor-pointer"
            >
              <option value="">General Field Work</option>
              {crops.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.variety}) - {c.fieldSector}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[10.5px] font-bold text-gray-600 uppercase mb-1">Priority</label>
            <select 
              value={priority}
              onChange={e => setPriority(e.target.value as Task['priority'])}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden cursor-pointer"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-gray-600 uppercase mb-1">Target Date</label>
            <input 
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>
          <div className="flex items-end">
            <button 
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg p-2 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition duration-150 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Schedule Task
            </button>
          </div>
        </div>
      </form>

      {/* Task List items */}
      <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
        {filteredTasks.length === 0 ? (
          <div className="py-8 text-center bg-gray-50/30 rounded-xl border border-dashed border-gray-200 text-xs text-gray-500">
            No active schedules matching filter. Great work!
          </div>
        ) : (
          filteredTasks.map(task => {
            const linkedCrop = crops.find(c => c.id === task.cropId);
            return (
              <div 
                key={task.id} 
                className={`flex items-start justify-between gap-3 p-3 rounded-xl border transition-all duration-150 ${
                  task.completed 
                    ? 'bg-gray-50/50 border-gray-150 text-gray-400 line-through' 
                    : 'bg-white border-gray-100 hover:border-gray-200'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <button 
                    onClick={() => onToggleTask(task.id)}
                    className="mt-0.5 text-gray-400 hover:text-emerald-600 transition shrink-0 cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Square className="w-4 h-4 text-gray-300 hover:border-emerald-500" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-gray-800 break-words block">{task.title}</span>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10px] text-gray-500 font-medium">
                      <span className={`px-1.5 py-0.5 border rounded-full text-[9px] ${getPriorityBadgeColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                      {linkedCrop && (
                        <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-full border border-emerald-100 truncate max-w-[120px]">
                          Plot: {linkedCrop.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1 px-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition shrink-0 cursor-pointer"
                  title="Remove Task"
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
