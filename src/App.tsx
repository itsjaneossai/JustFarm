import React, { useState, useEffect } from 'react';
import { Crop, Task, Reminder, ChatMessage } from './types';
import CropMonitor from './components/CropMonitor';
import WeatherWidget from './components/WeatherWidget';
import TodoPanel from './components/TodoPanel';
import ReminderPanel from './components/ReminderPanel';
import AgriChatPanel from './components/AgriChatPanel';
import NewsletterPanel from './components/NewsletterPanel';
import OfflineManualWidget from './components/OfflineManualWidget';
import { Sprout, Bell, ListTodo, MessageSquare, BookOpen, Sun, HelpCircle, HeartHandshake, WifiOff } from 'lucide-react';

const INITIAL_CROPS: Crop[] = [
  {
    id: 'crop-1',
    name: 'Cassava',
    variety: 'TME 419 (Improved Resistant)',
    plantedDate: '2026-02-10',
    harvestExpectedDate: '2026-11-20',
    healthStatus: 'HEALTHY',
    soilMoisture: 68,
    fieldSector: 'North Field A',
    currentYieldEst: '12.4 tons/hectare',
    notes: 'Strong canopy resistance to Cassava Mosaic virus. Organic compost applied during ridges preparation.',
  },
  {
    id: 'crop-2',
    name: 'White Yam',
    variety: 'Dioscorea Rotundata (Local King)',
    plantedDate: '2026-03-20',
    harvestExpectedDate: '2026-10-15',
    healthStatus: 'NEEDS_WATER',
    soilMoisture: 28,
    fieldSector: 'Greenhouse 1',
    currentYieldEst: '8.5 tons/hectare',
    notes: 'Symptom: mild foliage wilting at midday. Lay down dried guinea grass mulch urgently to protect Solum moisture.',
  },
  {
    id: 'crop-3',
    name: 'Cocoa Orchard',
    variety: 'Amelonado Elite Hybrid',
    plantedDate: '2024-05-10',
    harvestExpectedDate: '2026-11-15',
    healthStatus: 'PEST_WARNING',
    soilMoisture: 72,
    fieldSector: 'East Terrace',
    currentYieldEst: '1.2 tons/hectare',
    notes: 'Identified trace black pod fungal dampness on young lower pods. Scheduled organic wood-ash wash treatment.',
  }
];

const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    cropId: 'crop-3',
    title: 'Spray organic Neem seed extract on Amelonado Cocoa nodes',
    dueDate: '2026-05-30',
    completed: false,
    priority: 'HIGH',
    notes: 'Mix 50ml neem filtrate with mild soap emulsifier before spraying early morning.'
  },
  {
    id: 'task-2',
    title: 'Prepare grass mulch layers for White Yam mounds',
    dueDate: '2026-05-29',
    completed: false,
    priority: 'HIGH'
  },
  {
    id: 'task-3',
    cropId: 'crop-1',
    title: 'Uproot stray weeds around Cassava mounds to prevent whitefly nesting',
    dueDate: '2026-06-05',
    completed: true,
    priority: 'LOW'
  }
];

const INITIAL_REMINDERS: Reminder[] = [
  {
    id: 'rem-1',
    title: 'Early Morning Beetle Sweep & Insect Check',
    time: '06:30',
    enabled: true,
    daysOfWeek: [1, 2, 3, 4, 5]
  },
  {
    id: 'rem-2',
    title: 'Apply Soluble Ash Treatment on Soil bases',
    time: '17:30',
    enabled: true,
    daysOfWeek: [1, 3, 5],
    cropId: 'crop-2'
  }
];

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'welcome',
    sender: 'ai',
    text: "Moni o! Sannu! Bonjour! Welcome! I am Dr. Flora, your specialized digital farm extension agronomist. Today is excellent for field evaluations across West African smallholdings, especially checking on the moisture levels of your White Yam ridges.\n\nYou can switch to your preferred dialect (such as Pidgin, Yoruba, Hausa, Igbo, Twi, Wolof, French) using the dropdown above. How can I assist you with your crops or general pest diagnostics today?",
    timestamp: '12:00 PM'
  }
];

export default function App() {
  const [crops, setCrops] = useState<Crop[]>(() => {
    const data = localStorage.getItem('agri_crops');
    return data ? JSON.parse(data) : INITIAL_CROPS;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const data = localStorage.getItem('agri_tasks');
    return data ? JSON.parse(data) : INITIAL_TASKS;
  });

  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const data = localStorage.getItem('agri_reminders');
    return data ? JSON.parse(data) : INITIAL_REMINDERS;
  });

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const data = localStorage.getItem('agri_chat');
    return data ? JSON.parse(data) : INITIAL_CHAT;
  });

  // Active Tab state
  // 'crops-weather' | 'agenda' | 'ai-helper' | 'newsletter' | 'offline-playbook'
  const [activeTab, setActiveTab] = useState<'crops-weather' | 'agenda' | 'ai-helper' | 'newsletter' | 'offline-playbook'>('crops-weather');

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('agri_crops', JSON.stringify(crops));
  }, [crops]);

  useEffect(() => {
    localStorage.setItem('agri_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('agri_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('agri_chat', JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Crop Handlers
  const handleAddCrop = (newCrop: Omit<Crop, 'id'>) => {
    const crop: Crop = {
      ...newCrop,
      id: `crop-${Date.now()}`
    };
    setCrops([...crops, crop]);
  };

  const handleUpdateCrop = (updated: Crop) => {
    setCrops(crops.map(c => c.id === updated.id ? updated : c));
  };

  const handleDeleteCrop = (id: string) => {
    setCrops(crops.filter(c => c.id !== id));
    // Also remove reference in tasks
    setTasks(tasks.map(t => t.cropId === id ? { ...t, cropId: undefined } : t));
    // and reminders
    setReminders(reminders.map(r => r.cropId === id ? { ...r, cropId: undefined } : r));
  };

  // Task Handlers
  const handleAddTask = (newTask: Omit<Task, 'id'>) => {
    const task: Task = {
      ...newTask,
      id: `task-${Date.now()}`
    };
    setTasks([task, ...tasks]);
  };

  const handleToggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // Reminder Handlers
  const handleAddReminder = (newRem: Omit<Reminder, 'id'>) => {
    const rem: Reminder = {
      ...newRem,
      id: `rem-${Date.now()}`
    };
    setReminders([rem, ...reminders]);
  };

  const handleToggleReminder = (id: string) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const handleDeleteReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  // Chat Handlers
  const handleSendMessage = (msg: ChatMessage) => {
    setChatHistory(prev => [...prev, msg]);
  };

  const handleClearChat = () => {
    setChatHistory([INITIAL_CHAT[0]]);
  };

  // Summary Metrics
  const activeAlertsCount = crops.filter(c => c.healthStatus === 'NEEDS_WATER' || c.healthStatus === 'PEST_WARNING').length;
  const pendingTasksCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-800 antialiased selection:bg-emerald-100 selection:text-emerald-900 pb-16">
      
      {/* Dynamic Top Announcement / Warning */}
      {activeAlertsCount > 0 && (
        <div id="farm-warning-bar" className="bg-amber-500 text-slate-950 px-4 py-2.5 text-xs text-center font-bold tracking-tight shadow-inner flex items-center justify-center gap-1.5 animate-pulse duration-[3000ms]">
          <Sun className="w-4 h-4 text-emerald-905" />
          Attention: {activeAlertsCount} of your crop blocks require immediate field intervention (irrigation or pest control). Check your monitoring tab.
        </div>
      )}

      {/* Main App Bar Header */}
      <header className="bg-slate-900 border-b border-slate-800 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-md border border-emerald-400">
              <Sprout className="w-5 h-5 text-emerald-10" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1">
                Dr. Flora Extension Advisor
              </h1>
              <p className="text-[10px] text-emerald-400 font-medium">West African Smallholder Advisory System</p>
            </div>
          </div>

          {/* Quick Real-Time Metrics bar */}
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-gray-300">Crops: {crops.length} registered</span>
            </div>
            <div className="bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${pendingTasksCount > 0 ? 'bg-amber-400' : 'bg-green-400'}`}></span>
              <span className="text-gray-300">Tasks: {pendingTasksCount} pending</span>
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Navigation Categories Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 border-b border-gray-200 pb-4" id="navigation-tabs">
          <button
            id="tab-crops-weather"
            onClick={() => setActiveTab('crops-weather')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all duration-150 cursor-pointer text-center ${
              activeTab === 'crops-weather'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200 hover:border-gray-300'
            }`}
          >
            <Sprout className="w-4 h-4 shrink-0" />
            <span>Crops & Weather</span>
          </button>
          
          <button
            id="tab-agenda"
            onClick={() => setActiveTab('agenda')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all duration-150 cursor-pointer text-center ${
              activeTab === 'agenda'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200 hover:border-gray-300'
            }`}
          >
            <ListTodo className="w-4 h-4 shrink-0" />
            <span>To-Do & Alarms ({pendingTasksCount})</span>
          </button>

          <button
            id="tab-newsletter"
            onClick={() => setActiveTab('newsletter')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all duration-150 cursor-pointer text-center ${
              activeTab === 'newsletter'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200 hover:border-gray-300'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Crop Newsletters</span>
          </button>

          <button
            id="tab-offline-playbook"
            onClick={() => setActiveTab('offline-playbook')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all duration-150 cursor-pointer text-center ${
              activeTab === 'offline-playbook'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-sm'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <WifiOff className="w-4 h-4 text-emerald-600 animate-pulse shrink-0" />
            <span>Offline Playbook</span>
          </button>
        </div>

        {/* Dynamic content sections */}
        <div className="space-y-8 animate-in fade-in duration-305">
          {activeTab === 'crops-weather' && (
            <div className="space-y-8">
              {/* Weather section */}
              <WeatherWidget crops={crops} />

              {/* Crops monitor listing */}
              <CropMonitor 
                crops={crops} 
                onAddCrop={handleAddCrop} 
                onUpdateCrop={handleUpdateCrop} 
                onDeleteCrop={handleDeleteCrop} 
              />
            </div>
          )}

          {activeTab === 'agenda' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Todo checks panel */}
              <TodoPanel 
                tasks={tasks}
                crops={crops}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
              />

              {/* Reminders panel */}
              <ReminderPanel
                reminders={reminders}
                crops={crops}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
              />
            </div>
          )}

          {activeTab === 'ai-helper' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Interactive Help Description Panel */}
              <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-gray-200 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                    <HeartHandshake className="w-5 h-5 text-emerald-600" />
                    Farming AI Companion
                  </h3>
                  <p className="text-xs text-gray-600 mt-4 leading-relaxed">
                    Meet <strong>Dr. Flora</strong>, a specialized server-side agronomist conversational AI powered by <strong>Gemini 3.5 Flash</strong>. 
                  </p>
                  <ul className="text-xs text-gray-500 mt-4 space-y-2 list-disc pl-4 leading-relaxed">
                    <li>Get professional soil preparation strategies</li>
                    <li>Learn companion planting and organic pesticide formulations</li>
                    <li>Formulate NPK fertilization cycles specific to your variety</li>
                    <li>Read crop health signals before disease spreads</li>
                  </ul>
                </div>
                
                <div className="bg-emerald-50/50 p-4 border border-emerald-100 rounded-xl mt-6">
                  <span className="text-[10.5px] font-bold text-emerald-800 uppercase tracking-wide block mb-1">Satellite Link Secure</span>
                  <p className="text-[10.5px] text-gray-500 leading-normal">
                    Queries are processed on secure Google Cloud Run structures, preventing browser-side exposure of API keys.
                  </p>
                </div>
              </div>

              {/* Chatbot conversation list */}
              <div className="lg:col-span-2">
                <AgriChatPanel 
                  chatHistory={chatHistory}
                  onSendMessage={handleSendMessage}
                  onClearChat={handleClearChat}
                />
              </div>

            </div>
          )}

          {activeTab === 'newsletter' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-gray-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="font-semibold text-gray-950 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                    Agronomist Weekly Newsletters
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">Read peer-reviewed crop nutrition strategies or compile a custom seasonal issue.</p>
                </div>
              </div>

              {/* Newsletter grid container */}
              <NewsletterPanel crops={crops} />
            </div>
          )}

          {activeTab === 'offline-playbook' && (
            <div className="space-y-6">
              <OfflineManualWidget />
            </div>
          )}
        </div>

      </main>

      {/* Floating AI adviser hovering action button */}
      <div className="fixed bottom-10 right-6 md:right-8 z-50">
        <button
          onClick={() => setActiveTab('ai-helper')}
          className={`group flex items-center gap-2 px-4 py-3 rounded-full shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer relative ${
            activeTab === 'ai-helper'
              ? 'bg-slate-900 border border-slate-700 text-emerald-400 font-bold scale-105'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-500 font-semibold'
          }`}
          title="Chat with Dr. Flora AI Advisor"
          id="floating-ai-button"
        >
          <MessageSquare className="w-5 h-5 group-hover:rotate-12 transition-transform duration-200" />
          <span className="text-xs tracking-tight">Dr. Flora AI</span>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300"></span>
          </span>
        </button>
      </div>

    </div>
  );
}
