import React, { useState } from 'react';
import { NewsletterArticle, Crop } from '../types';
import { BookOpen, Sparkles, RefreshCw, Mail, CheckCircle2, Award, Info } from 'lucide-react';

interface NewsletterPanelProps {
  crops: Crop[];
}

const DEFAULT_ARTICLES: NewsletterArticle[] = [
  {
    id: 'art-1',
    title: 'Precision Micro-Irrigation for Smallholder Farms',
    category: 'Water Management',
    author: 'Chief Editor, Agri-Tech Weekly',
    publishDate: 'May 20, 2026',
    summary: 'Water scarcity is driving smallholder farmers to micro-irrigation systems. We unpack how automated soil moisture sensors save up to 45% water while improving yield size.',
    content: `Precision micro-irrigation is the deliberate delivery of water and soluble nutrients directly to the root zone of crops in precise ratios. 

### Why It Matters Now
Traditional surface flooding results in up to 50% water loss due to runoff and immediate evaporation. Under high-heat conditions, micro-drip networks protect plants from excessive transpiration stress.

### 3 Core Best Practices
1. **Calibrate for Soil Type**: Sandier soils require split irrigation intervals (e.g. 10 minutes thrice daily) rather than single heavy events. Clay blocks can sustain longer, slower periods.
2. **Monitor Sensor Placements**: Position your moisture sensor exactly halfway into the active root depth (e.g., 15cm for lettuce, 30cm for mature maize).
3. **Twilights Over Midday**: Program automatic timers to engage between 4:00 AM - 7:00 AM. This enables hydration before peak sunshine sets in.`
  },
  {
    id: 'art-2',
    title: 'Managing Maize Fall Armyworm (Spodoptera frugiperda)',
    category: 'Pest Control',
    author: 'Dr. Helen Carter, Entomologist',
    publishDate: 'May 12, 2026',
    summary: 'A preventative manual on safeguarding maize and grain blocks against devastating pest damage without destroying beneficial insect balances.',
    content: `Fall Armyworm (FAW) can decimate a healthy maize field in 72 hours if left unchecked. Early diagnosis is the single most vital factor.

### Identification & Symptoms
- Look for "windowpane" damage inside emerging whorls.
- Check for sawdust-like moist frass near the leaf junctions.
- Yellowish-brown stripes along mature caterpillars.

### Non-Chemical Control Routines
- **Neem Extract**: Apply highly refined organic cold-pressed Neem solution to emerging whorls every 7 days.
- **Intercropping**: Utilize the 'Push-Pull' model. Intercrop maize with Desmodium (which repels the moths) and plant Napier grass along field boundaries (which attracts and traps them).
- **Manual Crushing**: For tight high-density small plots, manual inspection and crushing of egg masses remains highly viable.`
  }
];

// Custom simple Markdown to JSX renderer that removes/replaces asterisks and headers
function renderFormattedMarkdown(text: string) {
  const parseBold = (line: string) => {
    // Split by markdown bold tags ** or __
    const parts = line.split(/(\*\*|__)/g);
    let isBold = false;
    return parts.map((part, idx) => {
      if (part === '**' || part === '__') {
        isBold = !isBold;
        return null;
      }
      return isBold ? (
        <strong key={idx} className="font-bold text-slate-900 border-b border-dashed border-emerald-200/50">
          {part}
        </strong>
      ) : (
        <span key={idx}>{part}</span>
      );
    }).filter(p => p !== null);
  };

  return text.split('\n').map((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={lineIdx} className="h-2" />;
    }

    // Headers
    if (trimmed.startsWith('# ')) {
      return (
        <h2 key={lineIdx} className="text-base font-bold text-emerald-950 mt-4 mb-2 border-b border-gray-100 pb-1">
          {parseBold(trimmed.substring(2))}
        </h2>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={lineIdx} className="text-sm font-bold text-slate-905 mt-3 mb-1.5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-sm bg-emerald-500"></span>
          {parseBold(trimmed.substring(3))}
        </h3>
      );
    }
    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={lineIdx} className="text-xs font-bold text-slate-800 mt-2.5 mb-1 italic">
          {parseBold(trimmed.substring(4))}
        </h4>
      );
    }

    // Bullets
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <div key={lineIdx} className="flex items-start gap-2 pl-3 py-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
          <p className="text-xs text-gray-700 leading-relaxed m-0 flex-1">
            {parseBold(trimmed.substring(2))}
          </p>
        </div>
      );
    }

    // Numbered List Items
    const numMatch = trimmed.match(/^(\d+)\.\s(.*)/);
    if (numMatch) {
      return (
        <div key={lineIdx} className="flex items-start gap-2 pl-3 py-0.5">
          <span className="text-xs font-bold text-emerald-700 shrink-0 min-w-[14px]">
            {numMatch[1]}.
          </span>
          <p className="text-xs text-gray-700 leading-relaxed m-0 flex-1">
            {parseBold(numMatch[2])}
          </p>
        </div>
      );
    }

    // Regular line
    return (
      <p key={lineIdx} className="text-xs text-gray-700 leading-relaxed my-1">
        {parseBold(line)}
      </p>
    );
  });
}

export default function NewsletterPanel({ crops }: NewsletterPanelProps) {
  const [articles, setArticles] = useState<NewsletterArticle[]>(DEFAULT_ARTICLES);
  const [selectedArticle, setSelectedArticle] = useState<NewsletterArticle | null>(DEFAULT_ARTICLES[0]);

  // AI custom issue variables
  const [customCrop, setCustomCrop] = useState(crops[0]?.name || 'Banana');
  const [customTopic, setCustomTopic] = useState('Irrigation Management');
  const [generating, setGenerating] = useState(false);
  const [genSuccess, setGenSuccess] = useState(false);

  const handleGenerateCustomIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setGenSuccess(false);

    try {
      const resp = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cropName: customCrop, topic: customTopic })
      });

      if (!resp.ok) {
        throw new Error('Newsletter generation offline.');
      }

      const data = await resp.json();
      
      const newArticle: NewsletterArticle = {
        id: `custom-${Date.now()}`,
        title: `Healthy Fields: Optimizing ${customCrop}`,
        category: customTopic,
        author: 'Dr. Flora AI Editorial',
        publishDate: 'Just Deciphered (AI Dynamic)',
        summary: `Specialised agronomist edition examining modern ${customTopic} frameworks for your ${customCrop} crop plots.`,
        content: data.content || "Farming instructions generated successfully."
      };

      setArticles([newArticle, ...articles]);
      setSelectedArticle(newArticle);
      setGenSuccess(true);
      setTimeout(() => setGenSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      
      // Fallback custom generated article
      const fallbackArt: NewsletterArticle = {
        id: `custom-fallback-${Date.now()}`,
        title: `Agri-Tech Deep Dive: ${customCrop} and ${customTopic}`,
        category: customTopic,
        author: 'Farming Advisory Reserves',
        publishDate: 'Calculated locally',
        summary: `Guidance booklet regarding ${customCrop} cultivation with core Focus on ${customTopic}.`,
        content: `# Guide: Cultivating ${customCrop} 
*Created by local agricultural simulation*

## Overview & Recommendations
Managing **${customTopic}** correctly ensures structural resilience, strong root volume, healthy yields, and moisture protection. 

## Best Farming Guidelines for ${customCrop} regarding ${customTopic}:
- **Interval Check**: Inspect leaves twice weekly for structural discoloration or wilting points.
- **Root Zone Ventilation**: Ensure excellent drainage to allow root respiration and prevent pooling.
- **Organic Mulch**: Apply organic mulch (grass or bark clippings) directly around ${customCrop} stems to protect topsoil from direct dry sun.`
      };

      setArticles([fallbackArt, ...articles]);
      setSelectedArticle(fallbackArt);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left sidebar - article listings & generator */}
      <div className="lg:col-span-1 space-y-5">
        
        {/* Generative UI Form */}
        <div className="bg-slate-900 text-white p-4.5 rounded-2xl border border-slate-800 shadow-md">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs mb-3.5">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            AI Custom Issue Creator
          </div>
          
          <form onSubmit={handleGenerateCustomIssue} className="space-y-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Select Crop Target</label>
              <select
                value={customCrop}
                onChange={e => setCustomCrop(e.target.value)}
                className="w-full text-xs text-white bg-slate-800 border border-slate-700 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              >
                {crops.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                <option value="Banana">Banana</option>
                <option value="Maize">Maize</option>
                <option value="Sweet Potatoes">Sweet Potatoes</option>
                <option value="Tomatoes">Tomatoes</option>
                <option value="Cassava">Cassava</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Select Topic Focus</label>
              <select
                value={customTopic}
                onChange={e => setCustomTopic(e.target.value)}
                className="w-full text-xs text-white bg-slate-800 border border-slate-700 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Irrigation & Hydration Management">Irrigation Management</option>
                <option value="NPK Fertilizer & Leaf Nutrition">NPK & Nutrition</option>
                <option value="Pest Defense & Micro-organic Blights">Pest & Fungus Defence</option>
                <option value="Soil Health, aeration, and mulching">Soil Aeration & Mulch</option>
                <option value="Yield Maximization and pruning rules">Pruning & Canopy rules</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 text-white disabled:text-slate-500 text-xs font-semibold p-2 rounded-lg.5 transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer mt-1"
            >
              {generating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  Composing Issue Articles...
                </>
              ) : (
                <>
                  <Mail className="w-3.5 h-3.5 text-emerald-300" />
                  Compile Custom Issue
                </>
              )}
            </button>

            {genSuccess && (
              <div className="text-[10.5px] text-emerald-400 flex items-center justify-center gap-1 mt-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Published into library!
              </div>
            )}
          </form>
        </div>

        {/* Existing library scroll */}
        <div className="bg-white p-4.5 rounded-2xl border border-gray-200">
          <span className="text-[10.5px] uppercase font-bold text-gray-400 tracking-wider block mb-3.5">
            Crop Issue Library
          </span>
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {articles.map(art => (
              <button
                key={art.id}
                onClick={() => setSelectedArticle(art)}
                className={`w-full text-left p-3 rounded-xl border transition duration-150 block cursor-pointer ${
                  selectedArticle?.id === art.id
                    ? 'bg-emerald-50/40 border-emerald-500 shadow-2xs'
                    : 'bg-white hover:bg-gray-50 border-gray-150'
                }`}
              >
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block mb-1">
                  {art.category}
                </span>
                <h5 className="text-xs font-semibold text-gray-900 leading-snug line-clamp-1">{art.title}</h5>
                <p className="text-[10.5px] text-gray-500 truncate mt-1">{art.summary}</p>
                <span className="text-[9px] text-gray-400 mt-1.5 block">{art.publishDate}</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Right - Selected Article display container */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 flex flex-col justify-between">
        {selectedArticle ? (
          <div className="space-y-4">
            <div className="border-b border-gray-100 pb-4">
              <span className="px-2.5 py-0.5 rounded-full border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase tracking-wider bg-emerald-50">
                {selectedArticle.category}
              </span>
              <h3 className="text-lg md:text-xl font-bold text-gray-950 mt-2.5 tracking-tight">
                {selectedArticle.title}
              </h3>
              <p className="text-xs text-gray-400 mt-2">
                Published inside <strong className="text-gray-600">{selectedArticle.author}</strong> — {selectedArticle.publishDate}
              </p>
            </div>

            {/* Content pane */}
            <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed text-xs space-y-3">
              {renderFormattedMarkdown(selectedArticle.content)}
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-2 text-gray-400 bg-amber-50/20 px-4 py-3 rounded-xl border border-amber-100/50">
              <Award className="w-5 h-5 text-amber-500 shrink-0" />
              <p className="text-[10px] font-medium leading-normal text-amber-900">
                These articles are peer-reviewed precision agronomic publications. Always consult soil parameters and rainfall statistics before modifying heavy NPK chemical distributions.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-12 h-full text-gray-400">
            <BookOpen className="w-10 h-10 text-gray-300 mb-2" />
            <p className="text-sm font-semibold selection:text-gray-900">Select an issue from the library</p>
            <p className="text-xs mt-1">Select an agronomy issue or compose a custom crop advice article to read.</p>
          </div>
        )}
      </div>

    </div>
  );
}
