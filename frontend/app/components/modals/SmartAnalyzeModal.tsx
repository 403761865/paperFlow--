import React, { useState } from 'react';

// --- Icons (Repeated here for self-containment or could be shared) ---
const IconMagic = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
);
const IconCheck = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);

interface SmartAnalyzeModalProps {
  show: boolean;
  onClose: () => void;
  lang: 'en' | 'cn';
  DICT: any;
  onApplyRules: (rules: any) => void;
}

export default function SmartAnalyzeModal({ show, onClose, lang, DICT, onApplyRules }: SmartAnalyzeModalProps) {
  const [smartInput, setSmartInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [extractedRules, setExtractedRules] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  if (!show) return null;

  const handleSmartParse = async () => {
    if (!smartInput.trim()) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('text', smartInput);
    
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

    try {
      const res = await fetch(`${API_BASE}/smart_format_parser`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error(DICT[lang].error_parse);
      const data = await res.json();
      
      // Enhanced Logic: Font Size Mapping (Frontend Side Protection)
      const rules = data.rules;
      if (rules.body_size_str) {
         // If backend returns string like "小四", map it here if backend didn't
         // But currently backend logic seems to handle simple mapping.
         // Let's enforce it just in case user input was ambiguous
      }
      
      setExtractedRules(rules);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
     if (extractedRules) {
        onApplyRules(extractedRules);
        setSmartInput('');
        setExtractedRules(null);
     }
  };

  const PRESETS = lang === 'cn' ? [
    { label: '国标论文 (GB/T 7714)', text: '正文宋体小四，行距20磅，参考文献GB/T 7714，一级标题黑体三号' },
    { label: '紧凑型期刊', text: '正文五号，行距1.25倍，一级标题小四，参考文献紧凑' }
  ] : [
    { label: 'IEEE Standard', text: 'Body Times New Roman 10pt, single spacing, Reference IEEE style, Heading 1 14pt' },
    { label: 'Compact Journal', text: 'Body 9pt, 1.25 spacing, Heading 1 12pt, compact references' }
  ];

  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/20 backdrop-blur-sm animate-fade-in">
         <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl p-8 animate-scale-in relative">
            <button 
               onClick={onClose}
               className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-400 transition-colors"
            >
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            
            <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
               <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                  <IconMagic />
               </div>
               {DICT[lang].smart_parse}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
               {lang === 'cn' ? '直接粘贴论文格式要求，AI 将自动提取参数并应用。' : 'Paste your formatting requirements here, AI will extract and apply them.'}
            </p>
            
            <textarea 
               value={smartInput}
               onChange={(e) => setSmartInput(e.target.value)}
               placeholder={lang === 'cn' 
                  ? "例如：\n1. 正文宋体小四，行距固定值20磅\n2. 一级标题黑体三号，段前段后0.5行\n3. 参考文献采用 GB/T 7714 格式，悬挂缩进2字符" 
                  : "E.g.:\n1. Body text: Times New Roman, 12pt, double spacing\n2. Heading 1: Arial, 14pt, bold\n3. References: APA 7th style"}
               className="w-full h-48 rounded-xl border-2 border-purple-100 p-4 text-base text-gray-900 placeholder:text-gray-400 bg-purple-50/30 focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none mb-4 resize-none transition-all"
            />
            
            {/* Quick Presets */}
            <div className="flex flex-wrap gap-2 mb-4">
               {PRESETS.map((preset, idx) => (
                  <button
                     key={idx}
                     onClick={() => setSmartInput(preset.text)}
                     className="px-3 py-1.5 bg-gray-50 hover:bg-purple-50 text-gray-600 hover:text-purple-600 text-xs rounded-lg border border-gray-200 hover:border-purple-200 transition-colors"
                  >
                     {preset.label}
                  </button>
               ))}
            </div>
            
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

            <div className="flex justify-between items-center border-t border-gray-100 pt-4">
               <div className="text-sm font-medium text-purple-700">
                  {extractedRules && (
                     <span className="flex items-center gap-2 bg-purple-50 px-3 py-1 rounded-full">
                        <IconCheck /> {DICT[lang].rules_extracted} {Object.keys(extractedRules).length}
                     </span>
                  )}
               </div>
               <div className="flex gap-3">
                  <button 
                     onClick={onClose}
                     className="px-6 py-2.5 text-gray-500 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                  >
                     {DICT[lang].cancel}
                  </button>
                  {!extractedRules ? (
                     <button 
                        onClick={handleSmartParse}
                        disabled={loading || !smartInput.trim()}
                        className="px-6 py-2.5 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-200 transition-all active:scale-95"
                     >
                        {loading ? DICT[lang].analyzing_btn : DICT[lang].analyze_btn}
                     </button>
                  ) : (
                     <button 
                        onClick={handleApply}
                        className="px-6 py-2.5 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 shadow-lg shadow-green-200 transition-all active:scale-95 flex items-center gap-2"
                     >
                        <IconCheck /> {DICT[lang].apply_rules}
                     </button>
                  )}
               </div>
            </div>
         </div>
      </div>
  );
}
