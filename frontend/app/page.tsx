'use client';

import { useState, useEffect } from 'react';
import SettingsPanel from './components/SettingsPanel';
import SmartAnalyzeModal from './components/modals/SmartAnalyzeModal';
import GlobalControlDashboard from './components/modals/GlobalControlDashboard';

// --- Icons (SVG Components for lightweight dependency-free usage) ---
const IconUpload = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
);
const IconFile = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
);
const IconChevronDown = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
);
const IconCheck = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);
const IconSettings = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
);
const IconMagic = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
);

// --- Interfaces ---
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

interface StructureItem {
  index: number;
  text: string;
  type: string;
}

// --- Constants & Defaults ---
const DICT = {
  en: {
    title: 'PaperFlow',
    step1: '1. Upload',
    step2: '2. Format',
    step3: '3. Export',
    upload_title: 'Drop your thesis here',
    upload_desc: 'Support .docx files up to 50MB',
    analyzing: 'Analyzing Structure...',
    start_fmt: 'Start Formatting',
    doc_outline: 'Document Outline',
    select_edit: 'Select groups to edit style',
    auto_save: 'Auto Save',
    citation_tpl: 'Citation Template',
    num_fmt: 'Numbering Format',
    fonts_layout: 'Fonts & Layout',
    font_cn: 'Chinese Font',
    font_en: 'English Font',
    font_size: 'Font Size (pt)',
    kerning: 'Kerning (pt)',
    para_spacing: 'Paragraph Spacing',
    line_spacing_mul: 'Multiple',
    line_spacing_fixed: 'Fixed (pt)',
    space_after: 'Space After',
    indent: 'First Line Indent',
    hanging: 'Hanging Indent (Ref)',
    preview_title: 'Live Preview',
    preview_ref_text: 'Zhang San. The art of paper formatting[J]. Journal of Typesetting, 2024.',
    preview_body_text: 'This is a sample text to demonstrate the real-time formatting effects.',
    auto_3line: 'Auto Three-Line Table',
    processing: 'Processing...',
    export_doc: 'Export Document',
    all_done: 'All Done!',
    success_msg: 'Your document has been formatted successfully.',
    download: 'Download .docx',
    format_another: 'Format Another File',
    error_select: 'Please select a file',
    error_parse: 'Parse failed',
    error_gen: 'Generation failed',
    preview_empty: 'Please upload a document to enable real-time preview',
    sort_refs: 'Sort References',
    sort_confirm: 'Reference order changed. Sort now?',
    moving_confirm: 'Move selected items to',
    smart_parse: 'Smart Format Parser',
    paste_req: 'Paste formatting requirements here...',
    apply_rules: 'Apply Extracted Rules',
    rules_extracted: 'Rules Extracted:',
    // New keys
    global_dashboard_title: 'Global Control Dashboard',
    global_dashboard_desc: 'One-stop formatting command center • All changes applied locally',
    cancel: 'Cancel',
    apply_all: 'Apply All Changes',
    section: 'Section',
    size: 'Size',
    line_spacing: 'Line Spacing',
    alignment_style: 'Alignment & Style',
    custom: 'Custom',
    multiple: 'Multiple',
    fixed: 'Fixed',
    single: 'Single',
    analyze_btn: 'Analyze Text',
     analyzing_btn: 'Analyzing...',
     paper_title: 'Paper Title',
     author_info: 'Author Info',
     heading1: 'Heading 1',
    heading2: 'Heading 2',
     heading3: 'Heading 3',
     heading4: 'Heading 4',
     heading5: 'Heading 5',
     body: 'Body Text',
    abstract: 'Abstract',
    keywords: 'Keywords',
    reference_header: 'Reference Header',
    reference_item: 'Reference Item',
    footnote: 'Footnote',
    keep_original: 'Keep Original',
    return_confirm: 'Return to upload? Unsaved changes will be lost.',
    back: 'Back',
    global: 'Global',
     alignment: 'Alignment',
     bold_ctrl_b: 'Bold (Ctrl+B)',
   },
   cn: {
    title: 'PaperFlow',
    step1: '1. 上传',
    step2: '2. 排版',
    step3: '3. 导出',
    upload_title: '将论文拖拽至此',
    upload_desc: '支持 .docx 文件，最大 50MB',
    analyzing: '正在解析结构...',
    start_fmt: '开始排版',
    doc_outline: '文档结构大纲',
    select_edit: '选择组以编辑样式',
    auto_save: '自动保存',
    citation_tpl: '引用模板',
    num_fmt: '序号格式',
    fonts_layout: '字体与排版',
    font_cn: '中文字体',
    font_en: '英文字体',
    font_size: '字号 (pt)',
    kerning: '字间距 (pt)',
    para_spacing: '段落间距',
    line_spacing_mul: '多倍行距',
    line_spacing_fixed: '固定值 (磅)',
    space_after: '段后距离',
    indent: '首行缩进',
    hanging: '悬挂缩进 (参考文献)',
    preview_title: '实时预览',
    preview_ref_text: '张三. 论文排版的艺术[J]. 排版学报, 2024.',
    preview_body_text: '这是一个示例文本，用于展示实时排版效果。排版助手可以帮助您快速整理论文格式。',
    auto_3line: '自动三线表转换',
    processing: '处理中...',
    export_doc: '导出文档',
    all_done: '完成！',
    success_msg: '您的文档已成功排版。',
    download: '下载 .docx',
    format_another: '排版另一个文件',
    error_select: '请选择一个文件',
    error_parse: '解析失败',
    error_gen: '生成失败',
    preview_empty: '请上传文档以启用实时预览',
    sort_refs: '一键排序',
    sort_confirm: '参考文献顺序已变化，是否立即重排？',
    moving_confirm: '即将移动选中的条目至',
    smart_parse: '智能格式解析',
    paste_req: '在此粘贴论文格式要求（如：摘要300字，行距20磅...）',
    apply_rules: '应用提取规则',
    rules_extracted: '已提取规则：',
    // New keys
    global_dashboard_title: '全局控制台',
    global_dashboard_desc: '一站式排版指挥中心 • 所有修改本地即时生效',
    cancel: '取消',
    apply_all: '应用全部修改',
    section: '区域',
    size: '字号',
    line_spacing: '行距',
    alignment_style: '对齐与样式',
    custom: '自定义',
    multiple: '倍数',
    fixed: '固定',
    single: '单倍',
    analyze_btn: '智能解析',
     analyzing_btn: '解析中...',
     paper_title: '论文标题',
     author_info: '作者信息',
     heading1: '一级标题',
    heading2: '二级标题',
     heading3: '三级标题',
     heading4: '四级标题',
     heading5: '五级标题',
     body: '正文内容',
    abstract: '摘要',
    keywords: '关键词',
    reference_header: '参考文献标题',
    reference_item: '参考文献条目',
    footnote: '脚注',
    keep_original: '保持原样',
    return_confirm: '返回上传页面？未保存的更改将丢失。',
    back: '返回',
    global: '全局设置',
     alignment: '对齐方式',
     bold_ctrl_b: '加粗 (Ctrl+B)',
   }
 };

const DEFAULT_SETTINGS: FormattingSettings = {
  paper_title: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 18, lineSpacingType: 'fixed', lineSpacingVal: 24, indent: false, kerning: 0, spaceAfter: 0, bold: true, alignment: 'center' },
  author_info: { fontEn: 'Times New Roman', fontCn: 'KaiTi', size: 12, lineSpacingType: 'fixed', lineSpacingVal: 18, indent: false, kerning: 0, spaceAfter: 0, alignment: 'center' },
  heading1: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 16, lineSpacingType: 'fixed', lineSpacingVal: 20, indent: false, kerning: 0, spaceAfter: 6, bold: true, alignment: 'center' },
  heading2: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 14, lineSpacingType: 'fixed', lineSpacingVal: 20, indent: false, kerning: 0, spaceAfter: 6, bold: true, alignment: 'left' },
  heading3: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 12, lineSpacingType: 'fixed', lineSpacingVal: 20, indent: true, kerning: 0, spaceAfter: 0, bold: true, alignment: 'left' },
  heading4: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 12, lineSpacingType: 'fixed', lineSpacingVal: 20, indent: true, kerning: 0, spaceAfter: 0, alignment: 'left' },
  heading5: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 10.5, lineSpacingType: 'fixed', lineSpacingVal: 18, indent: true, kerning: 0, spaceAfter: 0, alignment: 'left' },
  body: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 12, lineSpacingType: 'multiple', lineSpacingVal: 1.25, indent: true, kerning: 0, spaceAfter: 0, alignment: 'justify' },
  abstract: { fontEn: 'Times New Roman', fontCn: 'KaiTi', size: 12, lineSpacingType: 'multiple', lineSpacingVal: 1.25, indent: false, kerning: 0, spaceAfter: 0, alignment: 'justify' },
  keywords: { fontEn: 'Times New Roman', fontCn: 'KaiTi', size: 12, lineSpacingType: 'multiple', lineSpacingVal: 1.25, indent: false, kerning: 0, spaceAfter: 0, bold: true, alignment: 'justify' },
  reference_header: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 14, lineSpacingType: 'fixed', lineSpacingVal: 20, indent: false, kerning: 0, spaceAfter: 6, bold: true, alignment: 'center' },
  reference_item: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 10.5, lineSpacingType: 'multiple', lineSpacingVal: 1.25, indent: false, kerning: 0, hangingIndent: true, spaceAfter: 3, numberingStyle: '[1]', alignment: 'justify' },
  footnote: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 9, lineSpacingType: 'fixed', lineSpacingVal: 12, indent: false, kerning: 0, spaceAfter: 0, alignment: 'left' },
  keep_original: { fontEn: 'Arial', fontCn: 'SimSun', size: 12, lineSpacingType: 'multiple', lineSpacingVal: 1.25, indent: false, kerning: 0, spaceAfter: 0, alignment: 'left' },
  threeLineTable: true,
};

const REFERENCE_STYLES = {
  'gb7714': { label: 'GB/T 7714 (国标)', settings: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 10.5, lineSpacingType: 'multiple', lineSpacingVal: 1.25, indent: false, kerning: 0, hangingIndent: true, spaceAfter: 3, numberingStyle: '[1]' } },
  'apa': { label: 'APA 7th', settings: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 12, lineSpacingType: 'multiple', lineSpacingVal: 2.0, indent: false, kerning: 0, hangingIndent: true, spaceAfter: 0, numberingStyle: '1.' } },
  'mla': { label: 'MLA 9th', settings: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 12, lineSpacingType: 'multiple', lineSpacingVal: 2.0, indent: false, kerning: 0, hangingIndent: true, spaceAfter: 0, numberingStyle: '1.' } },
  'ieee': { label: 'IEEE', settings: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 10.5, lineSpacingType: 'fixed', lineSpacingVal: 12, indent: false, kerning: 0, hangingIndent: true, spaceAfter: 6, numberingStyle: '[1]' } },
};

const TEMPLATES: { [key: string]: { label: string, settings: FormattingSettings, desc: string } } = {
  'default': { label: '默认通用格式', desc: '适合一般文档排版', settings: DEFAULT_SETTINGS },
  'thesis': { 
    label: '本科毕业论文', 
    desc: '符合国标 GB/T 7714',
    settings: {
      ...DEFAULT_SETTINGS,
      heading1: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 16, lineSpacingType: 'fixed', lineSpacingVal: 20, indent: false, kerning: 0, spaceAfter: 12 },
      heading2: { fontEn: 'Times New Roman', fontCn: 'SimHei', size: 15, lineSpacingType: 'fixed', lineSpacingVal: 20, indent: false, kerning: 0, spaceAfter: 6 },
      body: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 12, lineSpacingType: 'fixed', lineSpacingVal: 20, indent: true, kerning: 0, spaceAfter: 0 }
    }
  },
  'journal': {
    label: '学术期刊 (紧凑)',
    desc: '适合投稿，行距较小',
    settings: {
      ...DEFAULT_SETTINGS,
      heading1: { fontEn: 'Arial', fontCn: 'SimHei', size: 14, lineSpacingType: 'multiple', lineSpacingVal: 1.5, indent: false, kerning: 0, spaceAfter: 6 },
      body: { fontEn: 'Times New Roman', fontCn: 'SimSun', size: 10.5, lineSpacingType: 'multiple', lineSpacingVal: 1.25, indent: true, kerning: 0, spaceAfter: 0 }
    }
  }
};

// --- Main Component ---
export default function Home() {
  const [step, setStep] = useState<1 | 2 | 3>(1); 
  const [file, setFile] = useState<File | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);
  const [structure, setStructure] = useState<StructureItem[]>([]);
  const [settings, setSettings] = useState<FormattingSettings>(DEFAULT_SETTINGS);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<keyof FormattingSettings>('body');
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]); 
  const [currentTemplate, setCurrentTemplate] = useState<string>('default'); 
  const [selectedItems, setSelectedItems] = useState<number[]>([]); 
  const [lang, setLang] = useState<'en' | 'cn'>('cn'); // Default to CN as per request
  const [previewContent, setPreviewContent] = useState<string>(''); // New: Real content preview
  const [showSmartParser, setShowSmartParser] = useState(false);
  const [showGlobalDashboard, setShowGlobalDashboard] = useState(false); // New: Global Control Dashboard

  // --- Undo/Redo History ---
  const [history, setHistory] = useState<{settings: FormattingSettings, structure: StructureItem[]}[]>([]);

  const addToHistory = () => {
    setHistory(prev => {
      const newHistory = [...prev, {
        settings: JSON.parse(JSON.stringify(settings)),
        structure: JSON.parse(JSON.stringify(structure))
      }];
      if (newHistory.length > 20) return newHistory.slice(newHistory.length - 20);
      return newHistory;
    });
  };

  const handleUndo = () => {
    setHistory(prev => {
      if (prev.length === 0) return prev;
      const lastState = prev[prev.length - 1];
      setSettings(lastState.settings);
      setStructure(lastState.structure);
      return prev.slice(0, prev.length - 1);
    });
  };

  const STRUCTURE_TYPES = [
    { value: 'paper_title', label: DICT[lang].paper_title },
    { value: 'author_info', label: DICT[lang].author_info },
    { value: 'abstract', label: DICT[lang].abstract },
    { value: 'keywords', label: DICT[lang].keywords },
    { value: 'heading1', label: DICT[lang].heading1 },
    { value: 'heading2', label: DICT[lang].heading2 },
    { value: 'heading3', label: DICT[lang].heading3 },
    { value: 'heading4', label: DICT[lang].heading4 },
    { value: 'heading5', label: DICT[lang].heading5 },
    { value: 'body', label: DICT[lang].body },
    { value: 'reference_header', label: DICT[lang].reference_header },
    { value: 'reference_item', label: DICT[lang].reference_item },
    { value: 'footnote', label: DICT[lang].footnote },
    { value: 'keep_original', label: DICT[lang].keep_original },
  ];

  // Load templates from localStorage (REMOVED)
  /* useEffect(() => {
    const savedTemplates = localStorage.getItem('user_templates');
    if (savedTemplates) {
       try {
          setUserTemplates(JSON.parse(savedTemplates));
       } catch (e) { console.error('Failed to load templates', e); }
    }
  }, []); */

  // Save current settings as template (REMOVED)
  /* const saveTemplate = () => {
     const name = prompt(lang === 'cn' ? '请输入模板名称' : 'Enter template name');
     if (!name) return;
     
     const newTemplate = { name, config: JSON.parse(JSON.stringify(settings)) };
     const updated = [...userTemplates, newTemplate];
     setUserTemplates(updated);
     localStorage.setItem('user_templates', JSON.stringify(updated));
     alert(lang === 'cn' ? '模板已保存' : 'Template saved');
  }; */

  // Apply Global Dashboard settings with deep merge
  const applyGlobalSettings = (newSettings: FormattingSettings) => {
     addToHistory();
     // Deep merge to ensure robustness
     const merged = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
     Object.keys(newSettings).forEach(k => {
        const key = k as keyof FormattingSettings;
        if (typeof newSettings[key] === 'object' && newSettings[key] !== null) {
           merged[key] = { ...merged[key], ...newSettings[key] };
        } else {
           merged[key] = newSettings[key];
        }
     });
     
     // Force update
     setSettings(JSON.parse(JSON.stringify(merged)));
     setShowGlobalDashboard(false);
  };

  const applyTemplate = (templateKey: string) => {
    if (TEMPLATES[templateKey]) {
      addToHistory();
      // Deep copy to ensure no reference issues
      const newSettings = JSON.parse(JSON.stringify(TEMPLATES[templateKey].settings));
      setSettings(newSettings);
      setCurrentTemplate(templateKey);
    }
  };

  // --- Effects ---
  // Re-process structure styles when settings change to ensure Outline updates
  useEffect(() => {
     if (structure.length > 0) {
        // Trigger a re-render of structure if needed (though structure text doesn't change, 
        // the Outline component below needs to read 'settings')
        // We pass 'settings' to Outline component via props if possible, 
        // or force update if Outline uses global context (not the case here, it's inline).
        // Since Outline is rendered below using 'settings[item.type]', it should automatically update.
     }
  }, [settings]);

  // Real-time Preview Logic
  useEffect(() => {
    const saved = localStorage.getItem('paper_formatter_state');
    if (saved) {
      try {
        const { settings, structure, fileId } = JSON.parse(saved);
        if (settings) setSettings({ ...DEFAULT_SETTINGS, ...settings });
        if (structure) setStructure(structure);
        if (fileId) {
           setFileId(fileId);
           setStep(2); 
        }
      } catch (e) { console.error("Failed to load state", e); }
    }
  }, []);

  useEffect(() => {
    if (fileId) {
      localStorage.setItem('paper_formatter_state', JSON.stringify({ settings, structure, fileId }));
    }
  }, [settings, structure, fileId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Undo (Ctrl+Z)
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (!e.ctrlKey) return;
      
      let targetType = '';
      if (e.key === '1') targetType = 'heading1';
      else if (e.key === '2') targetType = 'heading2';
      else if (e.key === '3') targetType = 'heading3';
      else if (e.key === '0') targetType = 'body';
      
      if (targetType && selectedItems.length > 0) {
        e.preventDefault();
        addToHistory();
        if (selectedItems.length >= 2) {
           if (window.confirm(`${DICT[lang].moving_confirm} '${STRUCTURE_TYPES.find(t=>t.value===targetType)?.label}'?`)) {
              setStructure(prev => prev.map(item => 
                selectedItems.includes(item.index) ? { ...item, type: targetType } : item
              ));
              setSelectedItems([]);
           }
        } else {
           setStructure(prev => prev.map(item => 
             selectedItems.includes(item.index) ? { ...item, type: targetType } : item
           ));
           setSelectedItems([]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItems, lang, settings, structure]);

  // Real-time Preview Logic
  useEffect(() => {
    // Force re-calculation even if structure is same but settings changed
    // Actually, settings change doesn't affect 'structure' text content, but it affects the STYLE of the preview container.
    // However, if we want to update the 'text' based on settings (like numbering), we need more logic.
    // For now, the style is applied via inline styles in the JSX below, which depends on 'settings[activeTab]'.
    // So deep clone of settings should trigger re-render of JSX.
    
    if (structure.length > 0) {
       const activeItems = structure.filter(s => s.type === activeTab);
       if (activeItems.length > 0) {
         setPreviewContent(activeItems[0].text + (activeItems.length > 1 ? '\n\n' + activeItems[1].text : ''));
       } else {
         setPreviewContent(structure[0]?.text || '');
       }
    }
  }, [activeTab, structure, settings]); // Added 'settings' dependency just in case logic evolves

  // --- DnD State ---
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);

  // --- Handlers ---
  const handleDragStart = (e: React.DragEvent, index: number) => {
    // If dragging an item that is NOT in selection, clear selection and select it
    if (!selectedItems.includes(index)) {
        setSelectedItems([index]);
    }
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // Create a ghost image if needed, or rely on browser default which shows the element
  };

  const handleDragOver = (e: React.DragEvent, targetType: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    // Visual feedback could be added here (e.g. highlight the group header)
  };

  const handleDrop = (e: React.DragEvent, targetType: string) => {
    e.preventDefault();
    if (selectedItems.length > 0) {
       // Move all selected items to targetType
       if (selectedItems.length >= 2) {
           if (window.confirm(`${DICT[lang].moving_confirm} '${STRUCTURE_TYPES.find(t=>t.value===targetType)?.label}'?`)) {
              addToHistory();
              setStructure(prev => prev.map(item => 
                selectedItems.includes(item.index) ? { ...item, type: targetType } : item
              ));
              setSelectedItems([]);
           }
       } else {
           addToHistory();
           setStructure(prev => prev.map(item => 
             selectedItems.includes(item.index) ? { ...item, type: targetType } : item
           ));
           setSelectedItems([]);
       }
    }
    setDraggedItemIndex(null);
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const toggleGroup = (type: string) => {
    setExpandedGroups(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const toggleItemSelection = (index: number, e?: React.MouseEvent) => {
    if (e && e.shiftKey && selectedItems.length > 0) {
       const lastIndex = selectedItems[selectedItems.length - 1];
       const start = Math.min(lastIndex, index);
       const end = Math.max(lastIndex, index);
       const newSelection: number[] = [];
       for (let i = start; i <= end; i++) {
          newSelection.push(i);
       }
       setSelectedItems(prev => Array.from(new Set([...prev, ...newSelection])));
    } else if (e && (e.ctrlKey || e.metaKey)) {
       setSelectedItems(prev => 
         prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
       );
    } 
    // Ordinary click: do nothing (no selection toggle)
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('请选择一个文件');
      return;
    }
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', file);

    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

    try {
      const res = await fetch(`${API_BASE}/analyze`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error('解析失败');
      const data = await res.json();
      setFileId(data.file_id);
      setStructure(data.structure);
      
      const preview = data.structure.map((s: any) => s.text).join('\n\n');
      setPreviewContent(preview);
      
      setStep(2);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStructureChange = (index: number, newType: string) => {
    addToHistory();
    // Check if the target index is in the current selection
    if (selectedItems.includes(index)) {
        // Batch update all selected items
        setStructure(prev => prev.map(item => 
            selectedItems.includes(item.index) ? { ...item, type: newType } : item
        ));
        setSelectedItems([]); // Clear selection after batch update
    } else {
        // Only update the single item
        setStructure(prev => prev.map(item => 
            item.index === index ? { ...item, type: newType } : item
        ));
    }
  };

  const handleGenerate = async () => {
    if (!fileId) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file_id', fileId);
    formData.append('settings', JSON.stringify(settings));
    formData.append('structure', JSON.stringify(structure));

    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

    try {
      const res = await fetch(`${API_BASE}/generate`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error('生成失败');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      setDownloadUrl(url);
      setStep(3);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSortReferences = async () => {
    if (!fileId) return;
    if (!confirm(DICT[lang].sort_confirm)) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append('file_id', fileId);
    formData.append('structure', JSON.stringify(structure));

    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

    try {
      const res = await fetch(`${API_BASE}/sort_references`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error('排序失败');
      const data = await res.json();
      setStructure(data.structure);
      // Update preview if needed
      if (activeTab === 'reference_item') {
         const refs = data.structure.filter((s:any) => s.type === 'reference_item');
         setPreviewContent(refs.map((s:any) => s.text).join('\n\n'));
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const applyExtractedRules = (rules: any) => {
    if (!rules) return;
    addToHistory();
    
    setSettings(prev => {
        // Deep copy needed for nested objects to trigger re-render
        const next = JSON.parse(JSON.stringify(prev));
        
        // Font Size Mapping
        const FONT_MAP: {[key: string]: number} = {
            '初号': 42, '小初': 36, '一号': 26, '小一': 24,
            '二号': 22, '小二': 18, '三号': 16, '小三': 15,
            '四号': 14, '小四': 12, '五号': 10.5, '小五': 9,
            '六号': 7.5, '小六': 6.5, '七号': 5.5, '八号': 5
        };

        // Apply Rules
        if (rules.body_font_cn) {
            next.body.fontCn = rules.body_font_cn;
        }
        if (rules.body_size) {
            // Check if string needs mapping
            if (typeof rules.body_size === 'string' && FONT_MAP[rules.body_size]) {
                next.body.size = FONT_MAP[rules.body_size];
            } else {
                next.body.size = Number(rules.body_size);
            }
        }
        if (rules.line_spacing_type) {
            next.body.lineSpacingType = rules.line_spacing_type;
            next.body.lineSpacingVal = rules.line_spacing_val;
        }
        if (rules.reference_style) {
            const style = REFERENCE_STYLES[rules.reference_style as keyof typeof REFERENCE_STYLES];
            if (style) {
                next.reference_item = { ...next.reference_item, ...style.settings } as StyleSetting;
            }
        }
        
        return next;
    });
    setShowSmartParser(false);
  };

  const updateSetting = (section: keyof FormattingSettings, field: keyof StyleSetting, value: any) => {
     addToHistory();
     setSettings(prev => ({
       ...prev,
       [section]: { ...(prev[section] as StyleSetting), [field]: value }
     }));
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] font-sans text-[#1D1D1F] selection:bg-blue-100 selection:text-blue-900">
       {/* Global Header */}
       <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 supports-[backdrop-filter]:bg-white/60">
          <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
             <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setStep(1); setFile(null); setFileId(null); setStructure([]); }}>
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">P</div>
                <h1 className="text-lg font-semibold tracking-tight">PaperFlow <span className="text-gray-400 font-normal ml-2 text-sm">v8.0</span></h1>
             </div>
             
             {/* Step Indicator */}
             <div className="flex items-center gap-4 text-sm font-medium">
                <span className={`transition-colors ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>{DICT[lang].step1}</span>
                <span className="text-gray-300">/</span>
                <span className={`transition-colors ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>{DICT[lang].step2}</span>
                <span className="text-gray-300">/</span>
                <span className={`transition-colors ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>{DICT[lang].step3}</span>
             </div>

             {/* Language Switcher */}
             <div className="flex bg-gray-100 rounded-lg p-1">
               <button 
                 onClick={() => setLang('cn')}
                 className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${lang === 'cn' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 中文
               </button>
               <button 
                 onClick={() => setLang('en')}
                 className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${lang === 'en' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 English
               </button>
             </div>
          </div>
       </header>

       <main className="max-w-[1400px] mx-auto p-6 min-h-[calc(100vh-64px)] flex flex-col">
          
          {/* STEP 1: Upload */}
          {step === 1 && (
             <div className="flex-1 flex flex-col items-center justify-center animate-fade-in-up">
                <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-12 text-center border border-gray-100 hover:border-blue-400 transition-all group relative overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                   
                   <input 
                      type="file" 
                      accept=".docx" 
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                   />
                   
                   <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600 group-hover:scale-110 transition-transform duration-300">
                      <IconUpload />
                   </div>
                   <h2 className="text-2xl font-bold text-gray-900 mb-3">{DICT[lang].upload_title}</h2>
                   <p className="text-gray-500 mb-8">{DICT[lang].upload_desc}</p>
                   
                   {file && (
                      <div className="inline-flex items-center gap-3 px-5 py-3 bg-blue-50 text-blue-700 rounded-full font-medium text-sm mb-6 animate-scale-in">
                         <IconFile />
                         {file.name}
                      </div>
                   )}
                   
                   <button 
                      onClick={handleAnalyze}
                      disabled={!file || loading}
                      className="w-full py-4 bg-[#007AFF] text-white rounded-2xl font-semibold text-lg hover:bg-[#0071E3] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] relative z-20"
                   >
                      {loading ? DICT[lang].analyzing : DICT[lang].start_fmt}
                   </button>
                </div>
             </div>
          )}

          {/* STEP 2: Main Workspace */}
          {step === 2 && (
             <div className="flex-1 grid grid-cols-12 gap-6 h-[calc(100vh-140px)] animate-fade-in">
                
                {/* Left Sidebar: Structure (Wider) */}
                <aside className="col-span-4 bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                   {/* Global Control Dashboard Modal */}
                   <GlobalControlDashboard 
                      show={showGlobalDashboard} 
                      onClose={() => setShowGlobalDashboard(false)}
                      currentSettings={settings}
                      onApplyAll={applyGlobalSettings}
                      DICT={DICT}
                      lang={lang}
                   />

                   <div className="p-5 border-b border-gray-50 bg-white/50 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between">
                      <div>
                        <h2 className="font-bold text-gray-900">{DICT[lang].doc_outline}</h2>
                        <p className="text-xs text-gray-400 mt-1">{DICT[lang].select_edit}</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={handleUndo}
                          disabled={history.length === 0}
                          className={`text-xs px-2 py-1 rounded border transition-colors flex items-center gap-1 font-medium ${history.length === 0 ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-gray-900'}`}
                          title="Ctrl+Z"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>
                          {lang === 'cn' ? '撤回' : 'Undo'}
                        </button>
                        <button 
                          onClick={() => setShowGlobalDashboard(true)}
                          className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded border border-blue-100 hover:bg-blue-100 transition-colors flex items-center gap-1 font-medium"
                        >
                          <IconSettings /> {DICT[lang].global}
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm(DICT[lang].return_confirm)) {
                               setStep(1); setFile(null); setFileId(null); setStructure([]);
                            }
                          }}
                          className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded"
                        >
                          {DICT[lang].back}
                        </button>
                      </div>
                   </div>

                   {/* Template Dropdown (REMOVED) */}
                   {/* {showTemplates && (
                     <div className="bg-white border-b border-gray-100 p-4 animate-fade-in shadow-inner">
                        <div className="flex justify-between items-center mb-3">
                           <span className="text-xs font-bold text-gray-500 uppercase">My Templates</span>
                           <button onClick={saveTemplate} className="text-xs text-blue-600 font-medium hover:underline">+ Save Current</button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
                           <button onClick={() => applyTemplate(DEFAULT_SETTINGS)} className="text-left px-3 py-2 rounded bg-gray-50 hover:bg-blue-50 text-xs text-gray-700 border border-transparent hover:border-blue-200 transition-all">
                              Default Standard
                           </button>
                           {userTemplates.map((t, i) => (
                             <button 
                               key={i} 
                               onClick={() => applyTemplate(t.config)}
                               className="text-left px-3 py-2 rounded bg-gray-50 hover:bg-blue-50 text-xs text-gray-700 border border-transparent hover:border-blue-200 transition-all relative group"
                             >
                               {t.name}
                               <span 
                                 onClick={(e) => {
                                    e.stopPropagation();
                                    const updated = userTemplates.filter((_, idx) => idx !== i);
                                    setUserTemplates(updated);
                                    localStorage.setItem('user_templates', JSON.stringify(updated));
                                 }}
                                 className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 px-1"
                               >
                                 ×
                               </span>
                             </button>
                           ))}
                        </div>
                     </div>
                   )} */}
                   
                   <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
                      {STRUCTURE_TYPES.map(typeObj => {
                         const items = structure.filter(s => s.type === typeObj.value);
                         if (items.length === 0) return null;
                         const isActive = activeTab === typeObj.value;
                         const isExpanded = expandedGroups.includes(typeObj.value);
                         
                         // Get current style for this type to display font size
                         const currentStyle = settings[typeObj.value as keyof FormattingSettings] as StyleSetting;

                         return (
                            <div key={typeObj.value} className="group/item">
                               <div 
                                  onClick={() => setActiveTab(typeObj.value as keyof FormattingSettings)}
                                  className={`
                                     flex items-center p-3 rounded-xl cursor-pointer transition-all duration-200
                                     ${isActive ? 'bg-[#007AFF] text-white shadow-md shadow-blue-500/20' : 'hover:bg-gray-50 text-gray-600'}
                                     hover:ring-2 hover:ring-blue-200
                                  `}
                               >
                                  <div className="flex-1 min-w-0">
                                     <div className="flex items-center justify-between mb-0.5">
                                        <span className={`font-semibold text-sm truncate ${typeObj.value === 'keep_original' ? 'text-gray-400' : ''}`}>{typeObj.label}</span>
                                        <div className="flex items-center gap-2">
                                           {/* Live Font Size Indicator */}
                                           {currentStyle && typeObj.value !== 'keep_original' && (
                                              <span className={`text-[10px] px-1.5 py-0.5 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                                                 {currentStyle.size}pt
                                              </span>
                                           )}
                                           <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                                              {items.length}
                                           </span>
                                        </div>
                                     </div>
                                     <div className={`text-xs truncate ${isActive ? 'text-blue-100' : (typeObj.value === 'keep_original' ? 'text-gray-300' : 'text-gray-400')}`}>
                                        {items[0].text}
                                     </div>
                                  </div>
                                  <button 
                                     onClick={(e) => { e.stopPropagation(); toggleGroup(typeObj.value); }}
                                     className={`ml-2 p-1 rounded-full transition-transform ${isExpanded ? 'rotate-180' : ''} ${isActive ? 'hover:bg-white/20' : 'hover:bg-gray-200'}`}
                                  >
                                     <IconChevronDown />
                                  </button>
                               </div>
                               
                               {/* Sub-list for correction */}
                               {isExpanded && (
                                  <div className="pl-4 pr-2 py-2 space-y-1 bg-gray-50/50 rounded-b-xl mb-2">
                                     {items.map(item => (
                                        <div 
                                           key={item.index}
                                           draggable
                                           onDragStart={(e) => handleDragStart(e, item.index)}
                                           onClick={(e) => toggleItemSelection(item.index, e)}
                                           className={`
                                              flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer transition-colors
                                              ${selectedItems.includes(item.index) ? 'bg-blue-100 text-blue-700 shadow-sm' : 'hover:bg-white text-gray-500'}
                                              active:cursor-grabbing hover:shadow-md
                                           `}
                                        >
                                           <div className={`w-3 h-3 rounded border flex items-center justify-center ${selectedItems.includes(item.index) ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white'}`}>
                                             {selectedItems.includes(item.index) && <div className="w-1.5 h-1.5 bg-white rounded-full"/>}
                                          </div>
                                          <span className={`truncate flex-1 ${item.type === 'keep_original' ? 'text-gray-400 italic' : ''}`}>{item.text}</span>
                                          
                                          {/* Type Quick Switcher */}
                                           <div className="relative group/settings">
                                             <select 
                                                value={item.type}
                                                onClick={e => e.stopPropagation()}
                                                onChange={(e) => handleStructureChange(item.index, e.target.value)}
                                                className="w-5 h-5 opacity-0 absolute inset-0 cursor-pointer z-10"
                                             >
                                                {STRUCTURE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                             </select>
                                             <div className="p-1 rounded-full hover:bg-gray-200 text-gray-400 group-hover/settings:text-blue-500 transition-colors">
                                                <IconSettings />
                                             </div>
                                           </div>
                                        </div>
                                     ))}
                                  </div>
                               )}
                            </div>
                         );
                      })}
                   </div>
                </aside>

                {/* Main: Settings & Preview */}
                <section className="col-span-8 flex flex-col gap-6 overflow-hidden">
                   
                   {/* Top Bar: Templates */}
                   <div className="flex items-center gap-2">
                     <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-2 flex gap-2 overflow-x-auto no-scrollbar flex-1">
                        {Object.entries(TEMPLATES).map(([key, tpl]) => (
                           <button
                              key={key}
                              onClick={() => applyTemplate(key)}
                              className={`
                                 flex-shrink-0 w-64 p-4 rounded-2xl border text-left transition-all duration-200 group
                                 ${currentTemplate === key 
                                    ? 'bg-gray-900 text-white border-gray-900 shadow-lg' 
                                    : 'bg-white text-gray-600 border-gray-100 hover:border-gray-300 hover:shadow-md'}
                              `}
                           >
                              <div className="flex items-center justify-between mb-2">
                                 <span className="font-bold text-sm">{tpl.label}</span>
                                 {currentTemplate === key && <IconCheck />}
                              </div>
                              <p className={`text-xs ${currentTemplate === key ? 'text-gray-400' : 'text-gray-400'}`}>{tpl.desc}</p>
                           </button>
                        ))}
                     </div>
                     
                     <button 
                        onClick={() => setShowSmartParser(!showSmartParser)}
                        className="h-full px-4 bg-white border border-purple-100 text-purple-600 rounded-3xl hover:bg-purple-50 shadow-sm flex flex-col items-center justify-center gap-1 transition-all"
                     >
                        <IconMagic />
                        <span className="text-xs font-bold">{DICT[lang].smart_parse}</span>
                     </button>
                   </div>

                   {/* Smart Parser Modal */}
                   <SmartAnalyzeModal 
                      show={showSmartParser} 
                      onClose={() => setShowSmartParser(false)}
                      lang={lang}
                      DICT={DICT}
                      onApplyRules={applyExtractedRules}
                   />

                   {/* Content Area: Settings + Preview */}
                   <div className="flex-1 grid grid-cols-2 gap-6 min-h-0">
                      
                      {/* Settings Form */}
                      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 overflow-y-auto custom-scrollbar">
                         <SettingsPanel 
                            activeTab={activeTab}
                            settings={settings}
                            setSettings={setSettings}
                            lang={lang}
                            DICT={DICT}
                            handleSortReferences={handleSortReferences}
                            STRUCTURE_TYPES={STRUCTURE_TYPES}
                            REFERENCE_STYLES={REFERENCE_STYLES}
                         />
                      </div>

                      {/* Live Preview & Actions */}
                      <div className="flex flex-col gap-6">
                         {/* Preview Card */}
                         <div className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative overflow-hidden flex flex-col items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/paper.png')]">
                            <div className="absolute top-4 left-4 text-xs font-bold text-gray-300 uppercase tracking-widest">{DICT[lang].preview_title}</div>
                            
                            <div 
                               className="w-[210mm] max-w-full bg-white shadow-2xl shadow-gray-400/40 rounded-sm mx-auto transition-all duration-300 overflow-y-auto max-h-[800px] custom-scrollbar border border-gray-200"
                               style={{
                                  padding: '30px 40px', // Standard margins
                                  minHeight: '297mm', // A4 height
                                  fontFamily: `${(settings[activeTab] as StyleSetting).fontEn}, ${(settings[activeTab] as StyleSetting).fontCn}, serif`,
                                  fontSize: `${(settings[activeTab] as StyleSetting).size}pt`,
                                  lineHeight: (settings[activeTab] as StyleSetting).lineSpacingType === 'fixed' 
                                    ? `${(settings[activeTab] as StyleSetting).lineSpacingVal}pt` 
                                    : (settings[activeTab] as StyleSetting).lineSpacingType === 'single'
                                        ? '1.2' 
                                        : (settings[activeTab] as StyleSetting).lineSpacingVal,
                                  textIndent: (settings[activeTab] as StyleSetting).hangingIndent ? '-2em' : ((settings[activeTab] as StyleSetting).indent ? '2em' : '0'),
                                  paddingLeft: (settings[activeTab] as StyleSetting).hangingIndent ? 'calc(40px + 2em)' : '40px', // Adjust padding for hanging indent
                                  letterSpacing: `${(settings[activeTab] as StyleSetting).kerning || 0}pt`,
                                  marginBottom: `${(settings[activeTab] as StyleSetting).spaceAfter || 0}pt`,
                                  fontWeight: (settings[activeTab] as StyleSetting).bold ? 'bold' : 'normal',
                                  textAlign: (settings[activeTab] as StyleSetting).alignment || 'justify',
                                  textAlignLast: (settings[activeTab] as StyleSetting).alignment === 'justify' ? 'left' : 'auto',
                                  textJustify: 'inter-character',
                                  whiteSpace: 'pre-wrap'
                               }}
                            >
                               {previewContent || DICT[lang].preview_empty}
                            </div>
                         </div>

                         {/* Action Bar */}
                         <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-4 flex items-center justify-between">
                            <label className="flex items-center gap-3 cursor-pointer ml-2">
                               <div className="relative">
                                  <input 
                                     type="checkbox" 
                                     className="sr-only peer"
                                     checked={settings.threeLineTable}
                                     onChange={(e) => setSettings({...settings, threeLineTable: e.target.checked})}
                                  />
                                  <div className="w-10 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                               </div>
                               <span className="text-sm font-medium text-gray-600">{DICT[lang].auto_3line}</span>
                            </label>

                            <button 
                               onClick={handleGenerate}
                               disabled={loading}
                               className="px-8 py-3 bg-black text-white rounded-full font-bold text-sm hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 active:scale-95 disabled:opacity-50 disabled:scale-100"
                            >
                               {loading ? DICT[lang].processing : DICT[lang].export_doc}
                            </button>
                         </div>
                      </div>
                   </div>
                </section>
             </div>
          )}

          {/* STEP 3: Success */}
          {step === 3 && (
             <div className="flex-1 flex flex-col items-center justify-center animate-fade-in-up">
                <div className="bg-white p-12 rounded-[40px] shadow-2xl shadow-blue-100/50 text-center max-w-lg w-full border border-white">
                   <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500 animate-bounce-slow">
                      <IconCheck />
                   </div>
                   <h2 className="text-3xl font-bold text-gray-900 mb-2">{DICT[lang].all_done}</h2>
                   <p className="text-gray-500 mb-10">{DICT[lang].success_msg}</p>
                   
                   <div className="space-y-3">
                      <a 
                         href={downloadUrl!}
                         download="formatted_paper.docx"
                         className="block w-full py-4 bg-[#007AFF] text-white rounded-2xl font-bold hover:bg-[#0071E3] transition-all shadow-lg shadow-blue-500/20"
                      >
                         {DICT[lang].download}
                      </a>
                      <button 
                         onClick={() => { setStep(1); setFile(null); setDownloadUrl(null); setStructure([]); }}
                         className="block w-full py-4 bg-gray-50 text-gray-600 rounded-2xl font-bold hover:bg-gray-100 transition-all"
                      >
                         {DICT[lang].format_another}
                      </button>
                   </div>
                </div>
             </div>
          )}

          {error && (
             <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-4 bg-white/80 backdrop-blur-md border border-red-100 text-red-600 rounded-2xl shadow-xl font-medium animate-slide-up flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/>
                {error}
             </div>
          )}
       </main>
    </div>
  );
}
