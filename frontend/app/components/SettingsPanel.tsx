'use client';

import React from 'react';

// Interfaces (duplicated or imported if possible, let's redefine for simplicity)
interface StyleSetting {
  fontEn: string;
  fontCn: string;
  size: number;
  lineSpacingType: 'fixed' | 'multiple' | 'single';
  lineSpacingVal: number;
  indent: boolean;
  kerning: number;
  hangingIndent?: boolean;
  spaceAfter?: number;
  numberingStyle?: string;
  bold?: boolean;
  alignment?: 'left' | 'center' | 'right' | 'justify';
}

interface FormattingSettings {
  paper_title: StyleSetting;
  author_info: StyleSetting;
  heading1: StyleSetting;
  heading2: StyleSetting;
  heading3: StyleSetting;
  heading4: StyleSetting;
  heading5: StyleSetting;
  body: StyleSetting;
  abstract: StyleSetting;
  keywords: StyleSetting;
  reference_header: StyleSetting;
  reference_item: StyleSetting;
  footnote: StyleSetting;
  keep_original: StyleSetting;
  threeLineTable: boolean;
}

interface SettingsPanelProps {
  activeTab: keyof FormattingSettings;
  settings: FormattingSettings;
  setSettings: React.Dispatch<React.SetStateAction<FormattingSettings>>;
  lang: 'en' | 'cn';
  DICT: any;
  handleSortReferences: () => void;
  STRUCTURE_TYPES: { value: string; label: string }[];
  REFERENCE_STYLES: any;
}

export default function SettingsPanel({
  activeTab,
  settings,
  setSettings,
  lang,
  DICT,
  handleSortReferences,
  STRUCTURE_TYPES,
  REFERENCE_STYLES
}: SettingsPanelProps) {

  const FONT_SIZES = [
    { label: '初号', value: 42 },
    { label: '小初', value: 36 },
    { label: '一号', value: 26 },
    { label: '小一', value: 24 },
    { label: '二号', value: 22 },
    { label: '小二', value: 18 },
    { label: '三号', value: 16 },
    { label: '小三', value: 15 },
    { label: '四号', value: 14 },
    { label: '小四', value: 12 },
    { label: '五号', value: 10.5 },
    { label: '小五', value: 9 },
    { label: '六号', value: 7.5 },
    { label: '小六', value: 6.5 },
    { label: '七号', value: 5.5 },
    { label: '八号', value: 5 },
  ];

  const updateSetting = (section: keyof FormattingSettings, field: keyof StyleSetting, value: any) => {
     setSettings(prev => ({
       ...prev,
       [section]: { ...(prev[section] as StyleSetting), [field]: value }
     }));
  };

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        const currentSetting = settings[activeTab];
        if (typeof currentSetting === 'object' && currentSetting !== null && 'bold' in currentSetting) {
             updateSetting(activeTab, 'bold', !currentSetting.bold);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, settings]);

  if (activeTab === 'threeLineTable') return null;
  if (!settings || !settings[activeTab]) return null;
  
  const current = settings[activeTab] as StyleSetting;
  const currentLabel = STRUCTURE_TYPES.find(t => t.value === activeTab)?.label;

  return (
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
           <h3 className="text-xl font-semibold text-gray-900 tracking-tight">{currentLabel}</h3>
           <span className="text-xs font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded-md">{DICT[lang].auto_save}</span>
        </div>

        {/* Reference Style Selector (Special) */}
        {activeTab === 'reference_item' && (
          <div className="p-4 bg-gray-50/50 rounded-xl border border-gray-100/50 space-y-3">
             <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{DICT[lang].citation_tpl}</label>
             <div className="grid grid-cols-2 gap-2">
                {Object.entries(REFERENCE_STYLES).map(([key, style]: [string, any]) => (
                  <button
                    key={key}
                    onClick={() => setSettings(prev => ({ ...prev, reference_item: { ...prev.reference_item, ...style.settings } as StyleSetting }))}
                    className="text-left px-3 py-2 bg-white rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-sm transition-all text-xs font-medium text-gray-700 active:scale-95"
                  >
                    {style.label}
                  </button>
                ))}
             </div>
             <div className="flex items-center gap-3 mt-2">
                <span className="text-xs text-gray-500">{DICT[lang].num_fmt}</span>
                <div className="flex gap-2">
                   {['[1]', '1.', '(1)'].map(fmt => (
                     <button 
                       key={fmt}
                       onClick={() => updateSetting(activeTab, 'numberingStyle', fmt)}
                       className={`px-2 py-1 text-xs rounded border ${current.numberingStyle === fmt ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-gray-200 text-gray-600'}`}
                     >
                       {fmt}
                     </button>
                   ))}
                </div>
                
                {/* Sort Button */}
                <button 
                  onClick={handleSortReferences}
                  className="ml-auto px-3 py-1 bg-green-50 text-green-600 border border-green-200 rounded text-xs hover:bg-green-100 flex items-center gap-1"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>
                  {DICT[lang].sort_refs}
                </button>
             </div>
          </div>
        )}

        {/* Fonts Section */}
        <div className="space-y-3">
           <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{DICT[lang].fonts_layout}</label>
           <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                 <span className="text-xs text-gray-400">{DICT[lang].font_cn}</span>
                 <select 
                    value={current.fontCn}
                    onChange={(e) => updateSetting(activeTab, 'fontCn', e.target.value)}
                    className="w-full bg-gray-50 border-none rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                 >
                    <option value="SimSun">宋体 (SimSun)</option>
                    <option value="SimHei">黑体 (SimHei)</option>
                    <option value="KaiTi">楷体 (KaiTi)</option>
                    <option value="FangSong">仿宋 (FangSong)</option>
                    <option value="Microsoft YaHei">微软雅黑</option>
                    <option value="Source Han Sans SC">思源黑体</option>
                    <option value="FZShuSong-Z01S">方正书宋</option>
                    <option value="Alibaba PuHuiTi">阿里巴巴普惠体</option>
                 </select>
              </div>
              <div className="space-y-1">
                 <span className="text-xs text-gray-400">{DICT[lang].font_en}</span>
                 <select 
                    value={current.fontEn}
                    onChange={(e) => updateSetting(activeTab, 'fontEn', e.target.value)}
                    className="w-full bg-gray-50 border-none rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                 >
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Arial">Arial</option>
                    <option value="Calibri">Calibri</option>
                    <option value="Roboto">Roboto</option>
                    <option value="Inter">Inter</option>
                    <option value="Merriweather">Merriweather</option>
                 </select>
              </div>
           </div>
           
           {/* Bold Toggle */}
           <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                <input 
                  type="checkbox" 
                  checked={current.bold || false}
                  onChange={(e) => updateSetting(activeTab, 'bold', e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="font-medium">{DICT[lang].bold_ctrl_b}</span>
              </label>
           </div>
        </div>

        {/* Alignment Section */}
        <div className="space-y-3">
           <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{DICT[lang].alignment}</label>
           <div className="grid grid-cols-4 gap-2 bg-gray-50 p-1 rounded-lg">
              {['left', 'center', 'right', 'justify'].map((align) => (
                <button
                  key={align}
                  onClick={() => updateSetting(activeTab, 'alignment', align)}
                  className={`py-1.5 rounded-md text-sm transition-all flex items-center justify-center ${
                    (current.alignment || 'justify') === align 
                      ? 'bg-white text-blue-600 shadow-sm font-medium' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  title={align.charAt(0).toUpperCase() + align.slice(1)}
                >
                  {/* Simple Icons */}
                  {align === 'left' && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="17" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="17" y1="18" x2="3" y2="18"></line></svg>}
                  {align === 'center' && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="10" x2="6" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="18" y1="18" x2="6" y2="18"></line></svg>}
                  {align === 'right' && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" y1="10" x2="7" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="21" y1="18" x2="7" y2="18"></line></svg>}
                  {align === 'justify' && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="21" y1="18" x2="3" y2="18"></line></svg>}
                </button>
              ))}
           </div>
        </div>

        {/* Spacing & Size */}
        <div className="grid grid-cols-2 gap-4">
           <div className="space-y-1">
              <span className="text-xs text-gray-400">{DICT[lang].font_size}</span>
              <div className="relative">
                <select
                  value={current.size}
                  onChange={(e) => updateSetting(activeTab, 'size', Number(e.target.value))}
                  className="w-full bg-gray-50 border-none rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-500/20 outline-none appearance-none"
                >
                  {FONT_SIZES.map(s => (
                    <option key={s.value} value={s.value}>{s.label} ({s.value}pt)</option>
                  ))}
                  <option value={current.size} disabled hidden>{DICT[lang].custom} ({current.size}pt)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
           </div>
           <div className="space-y-1">
              <span className="text-xs text-gray-400">{DICT[lang].kerning}</span>
              <input 
                type="number" 
                step="0.1"
                value={current.kerning || 0}
                onChange={(e) => updateSetting(activeTab, 'kerning', Number(e.target.value))}
                className="w-full bg-gray-50 border-none rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
           </div>
        </div>

        {/* Paragraph Spacing */}
        <div className="space-y-3">
           <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{DICT[lang].para_spacing}</label>
           <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-4">
              <select 
                 value={current.lineSpacingType}
                 onChange={(e) => {
                    const type = e.target.value as 'fixed' | 'multiple' | 'single';
                    updateSetting(activeTab, 'lineSpacingType', type);
                    if (type === 'single') {
                        updateSetting(activeTab, 'lineSpacingVal', 1.0);
                    }
                 }}
                 className="bg-white border-none rounded-lg px-2 py-1 text-sm shadow-sm"
              >
                 <option value="multiple">{DICT[lang].line_spacing_mul}</option>
                 <option value="fixed">{DICT[lang].line_spacing_fixed}</option>
                 <option value="single">{DICT[lang].single}</option>
              </select>
              {current.lineSpacingType !== 'single' && (
                <input 
                   type="number" 
                   step="0.1"
                   value={current.lineSpacingVal}
                   onChange={(e) => updateSetting(activeTab, 'lineSpacingVal', Number(e.target.value))}
                   className="flex-1 bg-transparent border-b border-gray-300 px-2 py-1 text-sm font-mono focus:border-blue-500 outline-none"
                />
              )}
           </div>
           <div className="flex items-center justify-between px-2">
              <span className="text-sm text-gray-600">{DICT[lang].space_after}</span>
              <div className="flex items-center gap-2">
                 <input 
                    type="number" 
                    value={current.spaceAfter || 0}
                    onChange={(e) => updateSetting(activeTab, 'spaceAfter', Number(e.target.value))}
                    className="w-16 bg-gray-50 border-none rounded px-2 py-1 text-sm text-right font-mono"
                 />
                 <span className="text-xs text-gray-400">pt</span>
              </div>
           </div>
        </div>

        {/* Toggles */}
        <div className="space-y-3 pt-2">
           <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-sm text-gray-700 font-medium">{DICT[lang].indent}</span>
              <div className="relative">
                 <input type="checkbox" checked={current.indent || false} onChange={(e) => updateSetting(activeTab, 'indent', e.target.checked)} className="sr-only peer"/>
                 <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
              </div>
           </label>
           
           {activeTab === 'reference_item' && (
             <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-gray-700 font-medium">{DICT[lang].hanging}</span>
                <div className="relative">
                   <input type="checkbox" checked={current.hangingIndent || false} onChange={(e) => updateSetting(activeTab, 'hangingIndent', e.target.checked)} className="sr-only peer"/>
                   <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                </div>
             </label>
           )}
        </div>
      </div>
  );
}
