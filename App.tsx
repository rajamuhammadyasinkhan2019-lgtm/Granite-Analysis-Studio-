
import React, { useState, useMemo } from 'react';
import { AppMode, GraniteSample } from './types';
import { SAMPLE_DATA } from './constants';
import SampleExplorer from './components/SampleExplorer';
import HarkerDiagram from './components/HarkerDiagram';
import TernaryPlot from './components/TernaryPlot';
import MapComponent from './components/MapComponent';
import { getPetrogeneticInsights } from './services/geminiService';

const App: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<AppMode>(AppMode.DASHBOARD);
  const [samples] = useState<GraniteSample[]>(SAMPLE_DATA);
  const [selectedSample, setSelectedSample] = useState<GraniteSample | null>(null);
  const [visibleSampleIds, setVisibleSampleIds] = useState<string[]>(SAMPLE_DATA.map(s => s.id));
  const [aiInsights, setAiInsights] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [isMapFilterActive, setIsMapFilterActive] = useState(false);

  // Filtered samples based on map boundaries (if active)
  const displayedSamples = useMemo(() => {
    if (!isMapFilterActive) return samples;
    return samples.filter(s => visibleSampleIds.includes(s.id));
  }, [samples, visibleSampleIds, isMapFilterActive]);

  const handleSampleSelect = (sample: GraniteSample) => {
    setSelectedSample(sample);
    setCurrentMode(AppMode.ANALYSIS);
  };

  const handleBoundsChange = (ids: string[]) => {
    setVisibleSampleIds(ids);
  };

  const runAiAnalysis = async (sample: GraniteSample) => {
    setLoadingInsights(true);
    const result = await getPetrogeneticInsights(sample);
    setAiInsights(result);
    setLoadingInsights(false);
  };

  // Stats calculation
  const stats = useMemo(() => {
    if (displayedSamples.length === 0) return { avgSio2: 0, avgAge: 0, formations: 0 };
    const sumSio2 = displayedSamples.reduce((acc, s) => acc + s.geochemistry.sio2, 0);
    const sumAge = displayedSamples.reduce((acc, s) => acc + s.age, 0);
    const uniqueFormations = new Set(displayedSamples.map(s => s.formation)).size;
    return {
      avgSio2: (sumSio2 / displayedSamples.length).toFixed(1),
      avgAge: Math.round(sumAge / displayedSamples.length),
      formations: uniqueFormations
    };
  }, [displayedSamples]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-xl font-black">G</div>
            <h1 className="text-xl font-bold tracking-tight">Granite Analysis Studio</h1>
          </div>
          <nav className="flex gap-1 bg-slate-800 p-1 rounded-lg">
            {[
              { id: AppMode.DASHBOARD, label: 'Dashboard', icon: 'fa-chart-pie' },
              { id: AppMode.EXPLORER, label: 'Explorer', icon: 'fa-table' },
              { id: AppMode.ANALYSIS, label: 'Analysis', icon: 'fa-microscope' },
              { id: AppMode.FIELD_WORK, label: 'Field', icon: 'fa-compass' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setCurrentMode(tab.id)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                  currentMode === tab.id ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-slate-700 text-slate-300'
                }`}
              >
                <i className={`fas ${tab.icon} text-xs`}></i>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto p-4 md:p-8">
        {currentMode === AppMode.DASHBOARD && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <i className="fas fa-map-marked-alt text-blue-500"></i>
                  Sample Distribution Map
                </h2>
                <div className="flex items-center gap-2">
                   <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Sync View Filter</span>
                   <button 
                    onClick={() => setIsMapFilterActive(!isMapFilterActive)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isMapFilterActive ? 'bg-blue-600' : 'bg-gray-200'}`}
                   >
                     <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isMapFilterActive ? 'translate-x-6' : 'translate-x-1'}`} />
                   </button>
                </div>
              </div>
              <div className="h-[400px] relative">
                <MapComponent 
                  samples={samples} 
                  onSampleClick={handleSampleSelect}
                  onBoundsChange={handleBoundsChange}
                  selectedSampleId={selectedSample?.id}
                />
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <i className="fas fa-tachometer-alt text-blue-500"></i>
                Project Statistics {isMapFilterActive && <span className="text-[10px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">FILTERED</span>}
              </h2>
              <div className="space-y-4">
                <StatRow label="Active Samples" value={displayedSamples.length} icon="fa-rock" />
                <StatRow label="Mean SiO2" value={`${stats.avgSio2}%`} icon="fa-flask" />
                <StatRow label="Avg. Sample Age" value={`${stats.avgAge} Ma`} icon="fa-clock" />
                <StatRow label="Formations" value={`${stats.formations} Units`} icon="fa-layer-group" />
              </div>
              
              <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 font-medium mb-2 uppercase">Visible Formations</p>
                <div className="flex flex-wrap gap-1">
                  {Array.from(new Set(displayedSamples.map(s => s.formation))).map(f => (
                    <span key={f} className="px-2 py-0.5 bg-white border border-gray-200 rounded text-[10px] text-gray-600 font-bold">{f}</span>
                  ))}
                  {displayedSamples.length === 0 && <span className="text-xs italic text-gray-400">No samples in view</span>}
                </div>
              </div>
            </div>

            <div className="col-span-1 md:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold mb-4">Geochemical Comparison: SiO2 vs K2O</h2>
              <HarkerDiagram samples={displayedSamples} xAxis="sio2" yAxis="k2o" />
            </div>
          </div>
        )}

        {currentMode === AppMode.EXPLORER && (
          <div className="space-y-6">
            <SampleExplorer samples={samples} onSelect={handleSampleSelect} />
          </div>
        )}

        {currentMode === AppMode.ANALYSIS && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold mb-4">Sample Selection</h2>
                <select 
                  className="w-full p-2 border rounded-lg"
                  value={selectedSample?.id || ''}
                  onChange={(e) => setSelectedSample(samples.find(s => s.id === e.target.value) || null)}
                >
                  <option value="">Select a sample...</option>
                  {samples.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
                </select>

                {selectedSample && (
                  <div className="mt-6 space-y-3">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Formation</p>
                      <p className="font-semibold">{selectedSample.formation}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Texture</p>
                      <p className="font-semibold">{selectedSample.texture}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Age</p>
                        <p className="font-semibold">{selectedSample.age} Ma</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Collector</p>
                        <p className="font-semibold">{selectedSample.collector}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {selectedSample && (
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                   <TernaryPlot samples={[selectedSample]} />
                </div>
              )}
            </div>

            <div className="lg:col-span-8 space-y-6">
              {selectedSample ? (
                <>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold flex items-center gap-2">
                        <i className="fas fa-brain text-purple-600"></i>
                        AI-Powered Petrogenetic Insights
                      </h2>
                      <button 
                        onClick={() => runAiAnalysis(selectedSample)}
                        disabled={loadingInsights}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        {loadingInsights ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-sparkles"></i>}
                        {aiInsights ? 'Refresh Analysis' : 'Analyze with Gemini'}
                      </button>
                    </div>
                    
                    <div className="prose prose-blue max-w-none min-h-[300px] bg-slate-50 p-6 rounded-xl border border-slate-200">
                      {loadingInsights ? (
                        <div className="flex flex-col items-center justify-center h-full py-12 text-slate-400">
                          <i className="fas fa-microchip text-4xl mb-4 animate-pulse"></i>
                          <p>Gemini is processing geochemical markers...</p>
                        </div>
                      ) : aiInsights ? (
                        <div className="markdown-content text-slate-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: aiInsights.replace(/\n/g, '<br/>') }} />
                      ) : (
                        <div className="text-center py-12 text-slate-400 italic">
                          Click the button above to generate AI petrogenetic modeling based on major/trace element chemistry.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-bold mb-4">Detailed Major Oxide Distribution</h2>
                    <HarkerDiagram samples={samples} xAxis="sio2" yAxis="al2o3" />
                  </div>
                </>
              ) : (
                <div className="bg-white p-12 rounded-xl border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400">
                  <i className="fas fa-hand-pointer text-5xl mb-4"></i>
                  <p className="text-lg font-medium">Select a sample to begin detailed analysis</p>
                </div>
              )}
            </div>
          </div>
        )}

        {currentMode === AppMode.FIELD_WORK && (
          <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
             <div className="text-center mb-8">
               <h2 className="text-2xl font-black text-slate-800">New Field Entry</h2>
               <p className="text-slate-500">Capture sample data on-site with automatic GPS logging</p>
             </div>
             
             <form className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">Sample ID</label>
                   <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. GR-2024-001" />
                 </div>
                 <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">Formation Name</label>
                   <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Geological unit" />
                 </div>
               </div>

               <div className="p-4 bg-blue-50 rounded-xl flex items-center justify-between border border-blue-100">
                 <div className="flex items-center gap-3">
                   <div className="p-3 bg-blue-600 text-white rounded-lg">
                     <i className="fas fa-location-arrow"></i>
                   </div>
                   <div>
                     <p className="text-sm font-bold text-blue-900">GPS Location</p>
                     <p className="text-xs text-blue-700">Waiting for precise coordinates...</p>
                   </div>
                 </div>
                 <button type="button" className="px-4 py-2 bg-white text-blue-600 font-bold rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors">
                   Get Location
                 </button>
               </div>

               <div>
                 <label className="block text-sm font-bold text-slate-700 mb-2">Texture Notes</label>
                 <textarea className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-32" placeholder="Describe grains, fabric, and alteration..."></textarea>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <button type="button" className="p-4 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-slate-50 transition-colors text-slate-400">
                    <i className="fas fa-camera text-2xl"></i>
                    <span className="text-xs font-bold uppercase tracking-widest">Add Photo</span>
                  </button>
                  <button type="button" className="p-4 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-slate-50 transition-colors text-slate-400">
                    <i className="fas fa-microphone text-2xl"></i>
                    <span className="text-xs font-bold uppercase tracking-widest">Voice Note</span>
                  </button>
               </div>

               <button type="submit" className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-black shadow-lg transition-all transform active:scale-[0.98]">
                 SAVE FIELD SAMPLE
               </button>
             </form>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t p-6 text-center text-sm text-gray-500">
        <p>© 2024 Granite Analysis Studio • v0.2.0 • Geospatial Integration Active</p>
      </footer>
    </div>
  );
};

const StatRow: React.FC<{ label: string; value: string | number; icon: string }> = ({ label, value, icon }) => (
  <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 text-xs">
        <i className={`fas ${icon}`}></i>
      </div>
      <span className="text-gray-600 font-medium">{label}</span>
    </div>
    <span className="font-bold text-gray-900">{value}</span>
  </div>
);

export default App;
