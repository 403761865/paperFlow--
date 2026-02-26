import React, { useState } from 'react';

// Define Types locally to avoid dependency issues, matching page.tsx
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

interface GlobalControlDashboardProps {
  show: boolean;
  onClose: () => void;
  currentSettings: FormattingSettings;
  onApplyAll: (newSettings: FormattingSettings) => void;
  DICT: any;
  lang: 'en' | 'cn';
}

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

export default function GlobalControlDashboard({ show, onClose, currentSettings, onApplyAll, DICT, lang }: GlobalControlDashboardProps) {
  const [localSettings, setLocalSettings] = useState<FormattingSettings>(JSON.parse(JSON.stringify(currentSettings)));

  // Sync with prop when opened
  React.useEffect(() => {
    if (show) {
        setLocalSettings(JSON.parse(JSON.stringify(currentSettings)));
    }
  }, [show, currentSettings]);

  if (!show) return null;

  const updateLocalSetting = (section: keyof FormattingSettings, field: keyof StyleSetting, value: any) => {
     setLocalSettings(prev => ({
       ...prev,
       [section]: { ...(prev[section] as StyleSetting), [field]: value }
     }));
  };

  const SECTIONS = [
      { key: 'paper_title' },
      { key: 'heading1' },
      { key: 'heading2' },
      { key: 'heading3' },
      { key: 'body' }, // Main focus
      { key: 'abstract' },
      { key: 'keywords' },
      { key: 'reference_header' },
      { key: 'reference_item' },
      { key: 'footnote' },
  ];

  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-md animate-fade-in">
         <div className="bg-white w-full max-w-6xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-scale-in">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
               <div>
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                     <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                     </div>
                     {DICT[lang].global_dashboard_title}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">{DICT[lang].global_dashboard_desc}</p>
               </div>
               <div className="flex gap-3">
                  <button onClick={onClose} className="px-5 py-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors font-medium">{DICT[lang].cancel}</button>
                  <button 
                     onClick={() => onApplyAll(localSettings)}
                     className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 active:scale-95 transition-all"
                  >
                     {DICT[lang].apply_all}
                  </button>
               </div>
            </div>

            {/* Grid Content */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50 custom-scrollbar">
               <div className="grid grid-cols-1 gap-4">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider sticky top-0 bg-gray-50 z-10">
                     <div className="col-span-2">{DICT[lang].section}</div>
                     <div className="col-span-2">{DICT[lang].font_cn}</div>
                     <div className="col-span-2">{DICT[lang].font_en}</div>
                     <div className="col-span-2">{DICT[lang].size}</div>
                     <div className="col-span-2">{DICT[lang].line_spacing}</div>
                     <div className="col-span-2">{DICT[lang].alignment_style}</div>
                  </div>

                  {SECTIONS.map((section) => {
                     const style = localSettings[section.key as keyof FormattingSettings] as StyleSetting;
                     if (!style) return null; // Safety check

                     return (
                        <div key={section.key} className="grid grid-cols-12 gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100 items-center hover:border-blue-300 transition-colors">
                           {/* Label */}
                           <div className="col-span-2 font-bold text-gray-700 text-sm flex items-center gap-2">
                              {section.key === 'body' && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"/>}
                              {DICT[lang][section.key] || section.key}
                           </div>

                           {/* Font CN */}
                           <div className="col-span-2">
                              <select 
                                 value={style.fontCn}
                                 onChange={(e) => updateLocalSetting(section.key as keyof FormattingSettings, 'fontCn', e.target.value)}
                                 className="w-full text-xs border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                              >
                                 <option value="SimSun">宋体</option>
                                 <option value="SimHei">黑体</option>
                                 <option value="KaiTi">楷体</option>
                                 <option value="FangSong">仿宋</option>
                                 <option value="Microsoft YaHei">微软雅黑</option>
                              </select>
                           </div>

                           {/* Font EN */}
                           <div className="col-span-2">
                              <select 
                                 value={style.fontEn}
                                 onChange={(e) => updateLocalSetting(section.key as keyof FormattingSettings, 'fontEn', e.target.value)}
                                 className="w-full text-xs border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                              >
                                 <option value="Times New Roman">Times New Roman</option>
                                 <option value="Arial">Arial</option>
                                 <option value="Calibri">Calibri</option>
                              </select>
                           </div>

                           {/* Size */}
                           <div className="col-span-2 relative">
                              <select
                                 value={style.size}
                                 onChange={(e) => updateLocalSetting(section.key as keyof FormattingSettings, 'size', Number(e.target.value))}
                                 className="w-full text-xs border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400 font-mono"
                              >
                                 {FONT_SIZES.map(s => (
                                    <option key={s.value} value={s.value}>{s.label} ({s.value}pt)</option>
                                 ))}
                                 <option value={style.size} disabled hidden>{DICT[lang].custom} ({style.size})</option>
                              </select>
                           </div>

                           {/* Line Spacing */}
                           <div className="col-span-2 flex gap-1">
                              <select 
                                 value={style.lineSpacingType}
                                 onChange={(e) => {
                                    const type = e.target.value;
                                    updateLocalSetting(section.key as keyof FormattingSettings, 'lineSpacingType', type);
                                    if (type === 'single') updateLocalSetting(section.key as keyof FormattingSettings, 'lineSpacingVal', 1.0);
                                 }}
                                 className="w-1/2 text-xs border-gray-200 rounded-lg p-1"
                              >
                                 <option value="multiple">{DICT[lang].multiple}</option>
                                 <option value="fixed">{DICT[lang].fixed}</option>
                                 <option value="single">{DICT[lang].single}</option>
                              </select>
                              {style.lineSpacingType !== 'single' && (
                                 <input 
                                    type="number"
                                    value={style.lineSpacingVal}
                                    onChange={(e) => updateLocalSetting(section.key as keyof FormattingSettings, 'lineSpacingVal', Number(e.target.value))}
                                    className="w-1/2 text-xs border-gray-200 rounded-lg p-1"
                                 />
                              )}
                           </div>

                           {/* Alignment & Bold */}
                           <div className="col-span-2 flex items-center gap-3">
                              <div className="flex bg-gray-100 rounded p-0.5">
                                 {['left', 'center', 'justify'].map((align) => (
                                    <button
                                       key={align}
                                       onClick={() => updateLocalSetting(section.key as keyof FormattingSettings, 'alignment', align)}
                                       className={`p-1 rounded ${style.alignment === align ? 'bg-white shadow text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                                       title={align}
                                    >
                                       {align === 'left' && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="17" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="17" y1="18" x2="3" y2="18"></line></svg>}
                                       {align === 'center' && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="10" x2="6" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="18" y1="18" x2="6" y2="18"></line></svg>}
                                       {align === 'justify' && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="21" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="21" y1="18" x2="3" y2="18"></line></svg>}
                                    </button>
                                 ))}
                              </div>
                              <button 
                                 onClick={() => updateLocalSetting(section.key as keyof FormattingSettings, 'bold', !style.bold)}
                                 className={`px-2 py-1 rounded text-xs font-bold border transition-colors ${style.bold ? 'bg-blue-50 border-blue-200 text-blue-600' : 'border-transparent text-gray-400 hover:bg-gray-100'}`}
                              >
                                 B
                              </button>
                           </div>
                        </div>
                     );
                  })}
               </div>
            </div>
         </div>
      </div>
  );
}
