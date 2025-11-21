
import React, { useRef, useState } from 'react';
import { StyleConfig, FontStyle, BackgroundImage, AspectRatio, LogoPosition, ThemePreset, ImageFilters } from '../types';
import { 
  Upload, Image as ImageIcon, Type, Layers, Sliders, Shuffle,
  ArrowUpFromLine, ChevronDown, Wand2, Plus, Trash2, Download,
  RotateCcw, Check
} from 'lucide-react';

interface ControlPanelProps {
  images: BackgroundImage[];
  onUploadImages: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (id: string) => void;
  onGenerateAiImage: () => void;
  isGeneratingImage: boolean;
  topic: string;
  setTopic: (s: string) => void;
  tone: string;
  setTone: (s: string) => void;
  count: number;
  setCount: (n: number) => void;
  wordLimitEnabled: boolean;
  setWordLimitEnabled: (b: boolean) => void;
  wordLimit: number;
  setWordLimit: (n: number) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  styleConfig: StyleConfig;
  onStyleChange: (c: StyleConfig) => void;
  customThemes: ThemePreset[];
  onSaveTheme: (name: string) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  images, onUploadImages, onRemoveImage, onGenerateAiImage, isGeneratingImage,
  topic, setTopic, tone, setTone, count, setCount,
  wordLimitEnabled, setWordLimitEnabled, wordLimit, setWordLimit,
  isGenerating, onGenerate, styleConfig, onStyleChange, customThemes, onSaveTheme
}) => {
  const bgInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'create' | 'image' | 'text'>('create');
  const [newThemeName, setNewThemeName] = useState<string>('');
  const [isSavingTheme, setIsSavingTheme] = useState<boolean>(false);

  // --- Helper Components ---
  const TabButton = ({ id, label, icon: Icon }: any) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`flex-1 py-4 flex flex-col items-center justify-center gap-1 border-b-2 transition-all ${
        activeTab === id 
          ? 'border-brand-blue text-brand-blue bg-slate-50' 
          : 'border-transparent text-slate-400 hover:text-brand-black hover:bg-slate-50'
      }`}
    >
      <Icon size={18} />
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </button>
  );

  const RangeSlider = ({ label, value, min, max, step, onChange, unit = "" }: any) => (
    <div className="mb-4">
      <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase mb-2">
        <span>{label}</span>
        <span className="text-brand-blue">{Math.round(value)}{unit}</span>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={value} onChange={onChange}
        className="w-full h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:bg-brand-black [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md hover:[&::-webkit-slider-thumb]:bg-brand-blue transition-all"
      />
    </div>
  );

  // --- Filter Handler ---
  const updateFilter = (key: keyof ImageFilters, val: number) => {
    onStyleChange({
      ...styleConfig,
      filters: { ...styleConfig.filters, [key]: val }
    });
  };

  return (
    <div className="w-full md:w-[420px] flex-shrink-0 bg-white h-full flex flex-col border-r border-slate-200 z-20 shadow-2xl relative">
      
      {/* Header */}
      <div className="px-6 pt-8 pb-4 bg-white shrink-0">
        <h1 className="text-2xl font-serif italic font-black text-brand-black tracking-tight mb-0.5">
          QuoteGenie<span className="text-brand-blue not-italic">.</span>
        </h1>
        <p className="text-brand-blue text-[9px] font-bold uppercase tracking-[0.3em]">Pro Studio Suite</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 shrink-0">
        <TabButton id="create" label="Generate" icon={Wand2} />
        <TabButton id="image" label="Layers" icon={ImageIcon} />
        <TabButton id="text" label="Type" icon={Type} />
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 p-6 space-y-8">
        
        {/* TAB 1: GENERATE */}
        {activeTab === 'create' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Topic Input */}
            <div className="bg-slate-50 border-2 border-slate-100 rounded-xl p-1 focus-within:border-brand-blue transition-colors">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <label className="text-[9px] font-black text-brand-blue uppercase tracking-widest mb-2 block">Core Concept</label>
                <textarea 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Type a subject..."
                  className="w-full text-xl font-serif font-bold text-brand-black placeholder-slate-300 outline-none bg-transparent resize-none h-16 leading-snug"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Tone</label>
                <div className="relative">
                  <select 
                    value={tone} onChange={(e) => setTone(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-brand-black text-sm font-bold py-2 px-3 rounded-lg appearance-none focus:border-brand-blue outline-none"
                  >
                    {["Inspirational", "Luxury", "Stoic", "Tech", "Minimalist", "Dark", "Romantic", "Funny", "Business"].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-3 text-slate-400 pointer-events-none"/>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Quantity</label>
                <input 
                  type="number" min={1} max={20} value={count} onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 text-brand-black text-sm font-bold py-2 px-3 rounded-lg focus:border-brand-blue outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Limit Word Count</span>
              <div className="flex items-center gap-2">
                 {wordLimitEnabled && (
                   <input type="number" value={wordLimit} onChange={(e) => setWordLimit(Number(e.target.value))} className="w-10 text-center text-xs font-bold border-b border-slate-300 bg-transparent"/>
                 )}
                 <button onClick={() => setWordLimitEnabled(!wordLimitEnabled)} className={`w-8 h-4 rounded-full relative transition-colors ${wordLimitEnabled ? 'bg-brand-blue' : 'bg-slate-300'}`}>
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${wordLimitEnabled ? 'left-4.5' : 'left-0.5'}`}/>
                 </button>
              </div>
            </div>

            <button
              onClick={onGenerate}
              disabled={isGenerating || !topic}
              className="w-full bg-brand-black text-white py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-brand-blue transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? <span className="animate-pulse">Processing...</span> : <><Wand2 size={14}/> Generate Collection</>}
            </button>
          </div>
        )}

        {/* TAB 2: IMAGE & LAYERS */}
        {activeTab === 'image' && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Background Source */}
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <h3 className="text-xs font-black text-brand-black uppercase tracking-wide">Source Material</h3>
                <button onClick={onGenerateAiImage} disabled={isGeneratingImage} className="text-[9px] font-bold text-brand-blue hover:underline flex items-center gap-1">
                  {isGeneratingImage ? 'Generating...' : <><Wand2 size={10}/> AI Generate</>}
                </button>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                <div onClick={() => bgInputRef.current?.click()} className="aspect-square border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center text-slate-400 hover:border-brand-blue hover:text-brand-blue cursor-pointer transition-colors bg-slate-50">
                  <Upload size={16} />
                  <span className="text-[8px] font-bold mt-1">UPLOAD</span>
                  <input ref={bgInputRef} type="file" multiple accept="image/*" className="hidden" onChange={onUploadImages} />
                </div>
                {images.map(img => (
                   <div key={img.id} className="relative group aspect-square rounded-lg overflow-hidden bg-slate-100 cursor-pointer shadow-sm">
                     <img src={img.url} alt="bg" className="w-full h-full object-cover" />
                     <button onClick={() => onRemoveImage(img.id)} className="absolute inset-0 bg-brand-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Trash2 size={14}/></button>
                   </div>
                ))}
              </div>
            </div>

            <hr className="border-slate-100"/>

            {/* Filters */}
            <div>
              <h3 className="text-xs font-black text-brand-black uppercase tracking-wide mb-4 flex items-center gap-2">
                <Sliders size={14} /> Studio Filters
              </h3>
              <RangeSlider label="Brightness" min={0} max={200} value={styleConfig.filters.brightness} onChange={(e:any) => updateFilter('brightness', Number(e.target.value))} unit="%" />
              <RangeSlider label="Contrast" min={0} max={200} value={styleConfig.filters.contrast} onChange={(e:any) => updateFilter('contrast', Number(e.target.value))} unit="%" />
              <RangeSlider label="Blur" min={0} max={20} value={styleConfig.filters.blur} onChange={(e:any) => updateFilter('blur', Number(e.target.value))} unit="px" />
              <RangeSlider label="Darken Overlay" min={0} max={1} step={0.1} value={styleConfig.overlayOpacity} onChange={(e:any) => onStyleChange({...styleConfig, overlayOpacity: Number(e.target.value)})} />
              
              {/* Gradient Toggle */}
              <div className="flex items-center justify-between mt-4">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Gradient Overlay</span>
                <button 
                  onClick={() => onStyleChange({...styleConfig, gradientOverlay: {...styleConfig.gradientOverlay, enabled: !styleConfig.gradientOverlay.enabled}})}
                  className={`w-8 h-4 rounded-full relative transition-colors ${styleConfig.gradientOverlay.enabled ? 'bg-brand-blue' : 'bg-slate-300'}`}
                >
                   <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${styleConfig.gradientOverlay.enabled ? 'left-4.5' : 'left-0.5'}`}/>
                </button>
              </div>
            </div>

            <hr className="border-slate-100"/>
            
             {/* Branding */}
             <div>
                <h3 className="text-xs font-black text-brand-black uppercase tracking-wide mb-3">Watermark</h3>
                <button onClick={() => logoInputRef.current?.click()} className="w-full py-2 border border-slate-200 rounded-lg text-[10px] font-bold uppercase text-slate-500 hover:bg-slate-50 flex items-center justify-center gap-2">
                  {styleConfig.logoUrl ? 'Change Logo' : 'Upload Logo'}
                </button>
                <input ref={logoInputRef} type="file" className="hidden" onChange={(e) => {
                  if(e.target.files?.[0]) onStyleChange({...styleConfig, logoUrl: URL.createObjectURL(e.target.files[0])})
                }}/>
             </div>
          </div>
        )}

        {/* TAB 3: TYPOGRAPHY */}
        {activeTab === 'text' && (
          <div className="space-y-8 animate-fade-in">
             
             {/* Presets */}
             <div className="space-y-3">
                <div className="flex justify-between">
                  <h3 className="text-xs font-black text-brand-black uppercase tracking-wide">Quick Themes</h3>
                  <button onClick={() => setIsSavingTheme(!isSavingTheme)} className="text-[9px] font-bold text-brand-blue uppercase"><Plus size={10} className="inline"/> New</button>
                </div>
                
                {isSavingTheme && (
                  <div className="flex gap-2 mb-2">
                    <input type="text" placeholder="Theme Name" value={newThemeName} onChange={e => setNewThemeName(e.target.value)} className="flex-1 border border-slate-200 text-xs p-1 rounded"/>
                    <button onClick={() => { onSaveTheme(newThemeName); setNewThemeName(''); setIsSavingTheme(false); }} className="bg-brand-black text-white px-3 rounded text-[9px] font-bold">SAVE</button>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  {customThemes.concat([
                    { name: 'Elegant', config: { fontFamily: FontStyle.SERIF, textAlign: 'center', textOffsetX: 0, textOffsetY: 0 } },
                    { name: 'Bold', config: { fontFamily: FontStyle.OSWALD, textAlign: 'left', textOffsetX: -10, textOffsetY: 10 } },
                    { name: 'Modern', config: { fontFamily: FontStyle.SANS, textAlign: 'center', textOffsetX: 0, textOffsetY: 0 } },
                  ]).map((theme, i) => (
                    <button key={i} onClick={() => onStyleChange({...styleConfig, ...theme.config})} className="py-2 border border-slate-200 text-[9px] font-bold uppercase text-slate-600 hover:border-brand-blue hover:text-brand-blue rounded">
                      {theme.name}
                    </button>
                  ))}
                </div>
             </div>

             <hr className="border-slate-100"/>

             {/* Font Controls */}
             <div>
                <div className="mb-4">
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-2 block">Font Family</label>
                  <div className="relative">
                    <select 
                      value={styleConfig.fontFamily} 
                      onChange={(e) => onStyleChange({...styleConfig, fontFamily: e.target.value as FontStyle})}
                      className="w-full appearance-none border border-slate-200 bg-white py-2 px-3 rounded-lg text-sm font-bold text-brand-black outline-none focus:border-brand-blue"
                    >
                      {Object.values(FontStyle).map(f => <option key={f} value={f}>{f.replace('font-', '').toUpperCase()}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-3 text-slate-400 pointer-events-none"/>
                  </div>
                </div>
                
                <RangeSlider label="Size" min={20} max={120} value={styleConfig.fontSize} onChange={(e:any) => onStyleChange({...styleConfig, fontSize: Number(e.target.value)})} />
                
                <div className="flex gap-4 mb-4">
                   <div className="flex-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase mb-2 block">Color</label>
                      <div className="flex gap-2">
                        {['#ffffff', '#000000', '#E1D0B3', '#4A70A9'].map(c => (
                          <button 
                            key={c} 
                            onClick={() => onStyleChange({...styleConfig, textColor: c})}
                            className={`w-8 h-8 rounded-full border-2 ${styleConfig.textColor === c ? 'border-brand-blue' : 'border-transparent'} shadow-sm`}
                            style={{backgroundColor: c}}
                          />
                        ))}
                        <input type="color" value={styleConfig.textColor} onChange={e => onStyleChange({...styleConfig, textColor: e.target.value})} className="w-8 h-8 rounded-full overflow-hidden border-0 p-0"/>
                      </div>
                   </div>
                </div>

                {/* Layout Offset */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-4">
                  <label className="text-[9px] font-black text-slate-400 uppercase mb-3 block">Position Fine-Tuning</label>
                  <RangeSlider label="Horizontal X" min={-50} max={50} value={styleConfig.textOffsetX} onChange={(e:any) => onStyleChange({...styleConfig, textOffsetX: Number(e.target.value)})} />
                  <RangeSlider label="Vertical Y" min={-50} max={50} value={styleConfig.textOffsetY} onChange={(e:any) => onStyleChange({...styleConfig, textOffsetY: Number(e.target.value)})} />
                </div>

                {/* Hashtags Toggle */}
                 <div className="flex items-center justify-between mt-4">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Show AI Hashtags</span>
                    <button onClick={() => onStyleChange({...styleConfig, showHashtags: !styleConfig.showHashtags})} className={`w-8 h-4 rounded-full relative transition-colors ${styleConfig.showHashtags ? 'bg-brand-blue' : 'bg-slate-300'}`}>
                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${styleConfig.showHashtags ? 'left-4.5' : 'left-0.5'}`}/>
                    </button>
                 </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
