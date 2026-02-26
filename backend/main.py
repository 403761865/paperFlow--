from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from docx import Document
from docx.shared import Pt, Inches, Cm, RGBColor
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_PARAGRAPH_ALIGNMENT, WD_LINE_SPACING
import io
import logging
from pathlib import Path
import json
import re
import uuid
import shutil

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = FastAPI()

# 允许跨域请求
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 确保 output 和 temp 目录存在
BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "output"
TEMP_DIR = BASE_DIR / "temp_uploads"
OUTPUT_DIR.mkdir(exist_ok=True)
TEMP_DIR.mkdir(exist_ok=True)

# --------------------------------------------------------------------------------
# Helper Functions for Formatting
# --------------------------------------------------------------------------------

def set_composite_font(run, latin_font, east_asia_font, size_pt, bold=False, kerning=0):
    """
    设置中西文复合字体及字间距
    """
    run.font.name = latin_font
    run.font.size = Pt(size_pt)
    run.bold = bold
    # 设置中文字体 (EastAsia)
    run._element.rPr.rFonts.set(qn('w:eastAsia'), east_asia_font)
    
    # 字间距 (Character Spacing)
    if kerning != 0:
        # spacing in w:spacing is in twentieths of a point
        spacing_val = int(kerning * 20)
        spacing = OxmlElement('w:spacing')
        spacing.set(qn('w:val'), str(spacing_val))
        run._element.rPr.append(spacing)

def apply_paragraph_formatting(paragraph, config):
    """
    应用段落格式设置（行间距、缩进等）
    """
    pf = paragraph.paragraph_format
    
    # 行间距
    if config.get('lineSpacingType') == 'fixed':
        pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
        pf.line_spacing = Pt(config.get('lineSpacingVal', 20))
    else:
        pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
        pf.line_spacing = config.get('lineSpacingVal', 1.25)
        
    # 首行缩进 (正文类)
    if config.get('indent', False):
        pf.first_line_indent = Cm(0.74) # 约2字符
    else:
        pf.first_line_indent = Cm(0)
    
    # 样式联动：keep_with_next (防止标题与正文断开)
    if config.get('keepWithNext', False):
        pf.keep_with_next = True
    
    # 段后距 (Space After)
    if config.get('spaceAfter', 0) > 0:
        pf.space_after = Pt(config.get('spaceAfter'))

def set_hanging_indent(paragraph, indent_cm=0.74):
    """
    设置悬挂缩进 (用于参考文献)
    """
    paragraph_format = paragraph.paragraph_format
    paragraph_format.first_line_indent = -Cm(indent_cm)
    paragraph_format.left_indent = Cm(indent_cm)

def set_border(table):
    """
    将表格转换为三线表样式 (顶底粗线，表头细线)
    """
    tbl = table._tbl
    tblPr = tbl.tblPr
    
    def get_border(val="single", sz="4", space="0", color="auto"):
        border = OxmlElement('w:bottom')
        border.set(qn('w:val'), val)
        border.set(qn('w:sz'), sz)
        border.set(qn('w:space'), space)
        border.set(qn('w:color'), color)
        return border
        
    def get_top_border(val="single", sz="12", space="0", color="auto"): 
        border = OxmlElement('w:top')
        border.set(qn('w:val'), val)
        border.set(qn('w:sz'), sz)
        border.set(qn('w:space'), space)
        border.set(qn('w:color'), color)
        return border

    tblBorders = OxmlElement('w:tblBorders')
    tblBorders.append(get_top_border(sz="12")) # Top Thick
    tblBorders.append(get_border(sz="12"))     # Bottom Thick
    
    left = OxmlElement('w:left')
    left.set(qn('w:val'), 'nil')
    tblBorders.append(left)
    
    right = OxmlElement('w:right')
    right.set(qn('w:val'), 'nil')
    tblBorders.append(right)
    
    insideV = OxmlElement('w:insideV')
    insideV.set(qn('w:val'), 'nil')
    tblBorders.append(insideV)
    
    insideH = OxmlElement('w:insideH')
    insideH.set(qn('w:val'), 'nil')
    tblBorders.append(insideH)

    if tblPr.find(qn('w:tblBorders')) is not None:
        tblPr.remove(tblPr.find(qn('w:tblBorders')))
    tblPr.append(tblBorders)

    if len(table.rows) > 0:
        row = table.rows[0]
        for cell in row.cells:
            tcPr = cell._tc.get_or_add_tcPr()
            tcBorders = OxmlElement('w:tcBorders')
            bottom = OxmlElement('w:bottom')
            bottom.set(qn('w:val'), 'single')
            bottom.set(qn('w:sz'), '4') 
            tcBorders.append(bottom)
            
            if tcPr.find(qn('w:tcBorders')) is not None:
                tcPr.remove(tcPr.find(qn('w:tcBorders')))
            tcPr.append(tcBorders)

def apply_superscript_citation(paragraph):
    """
    将段落中的引用 [1], [2-5] 等设置为上标
    """
    pattern = r'(\[\d+(?:-\d+)?\])'
    
    # Check if pattern exists first to avoid unnecessary run iteration
    if not re.search(pattern, paragraph.text):
        return

    # Backup original runs data
    original_runs = []
    for run in paragraph.runs:
        # Safely get eastAsia font
        east_asia = None
        if run._element.rPr is not None and run._element.rPr.rFonts is not None:
             east_asia = run._element.rPr.rFonts.get(qn('w:eastAsia'))

        original_runs.append({
            'text': run.text,
            'bold': run.bold,
            'italic': run.italic,
            'underline': run.underline,
            'font_name': run.font.name,
            'font_size': run.font.size,
            'color': run.font.color.rgb if run.font.color else None,
            'east_asia': east_asia
        })
        
    paragraph.clear()
    
    for run_data in original_runs:
        text = run_data['text']
        if not text: continue
        
        parts = re.split(pattern, text)
        
        for part in parts:
            if not part:
                continue
            
            new_run = paragraph.add_run(part)
            # Copy styles
            new_run.bold = run_data['bold']
            new_run.italic = run_data['italic']
            new_run.underline = run_data['underline']
            if run_data['font_name']: new_run.font.name = run_data['font_name']
            if run_data['font_size']: new_run.font.size = run_data['font_size']
            if run_data['color']: new_run.font.color.rgb = run_data['color']
            if run_data['east_asia']: new_run._element.rPr.rFonts.set(qn('w:eastAsia'), run_data['east_asia'])
            
            # Check if citation
            if re.match(pattern, part):
                new_run.font.superscript = True


# --------------------------------------------------------------------------------
# Analysis Logic (Enhanced Regex & Noise Removal)
# --------------------------------------------------------------------------------

def analyze_structure(doc):
    """
    扫描文档，返回结构列表
    """
    structure = []
    
    # Enhanced Regex patterns
    patterns = {
        'abstract': r'^(Abstract|摘要|摘\s+要)[:：]?',
        'keywords': r'^(Keywords|关键词)[:：]?',
        # 一级：^第[一二三四五六七八九十]+[章|部分] 或 ^[一二三四五六七八九十]+[、]
        'heading1': r'^(第[一二三四五六七八九十]+[章部分]|[一二三四五六七八九十]+、)\s*',
        # 二级：^（[一二三四五六七八九十]+） 或 ^\d+\.\d+
        'heading2': r'^(（[一二三四五六七八九十]+）|\d+\.\d+)\s*',
        # 三级：^\d+\.\d+\.\d+ 或 ^（\d+） 或 ^[①-⑩]
        'heading3': r'^(\d+\.\d+\.\d+|（\d+）|[①②③④⑤⑥⑦⑧⑨⑩])\s*', 
        # 四级：^\d+\.\d+\.\d+\.\d+ 或 ^（\d+）
        'heading4': r'^(\d+\.\d+\.\d+\.\d+|（\d+）)\s*',
        # 五级：^[a-z]\) 或 ^\d+\)
        'heading5': r'^([a-z]|\d+)\)\s*',
        'reference_header': r'^(References|参考文献|查重报告)',
        'footnote': r'^(\[\d+\]|[①-⑩])\s*' 
    }
    
    is_in_references = False
    
    for idx, para in enumerate(doc.paragraphs):
        text = para.text.strip()
        
        # 1. Noise Removal: Skip empty paragraphs
        if not text:
            continue
            
        item = {
            'index': idx,
            'text': text, 
            'type': 'body' # Default
        }
        
        # 2. Smart Pre-processing
        # Paper Title: Assume first non-empty paragraph is title
        if not structure and not any(re.match(p, text, re.IGNORECASE) for p in patterns.values()):
            item['type'] = 'paper_title'
            structure.append(item)
            continue
            
        # Author: Assume second paragraph is author
        if len(structure) == 1 and structure[0]['type'] == 'paper_title':
             if len(text) < 50 and not re.match(patterns['abstract'], text):
                item['type'] = 'author_info'
                structure.append(item)
                continue

        # Check Reference Section
        if re.match(patterns['reference_header'], text, re.IGNORECASE):
            is_in_references = True
            item['type'] = 'reference_header'
            structure.append(item)
            continue
            
        if is_in_references:
            # Smart Reference Item Detection
            # Match ^[\d+] (e.g. [1]) or contains [J], [M], [D], [N], [C], [EB/OL]
            if re.match(r'^\[\d+\]', text) or re.search(r'\[(J|M|D|N|C|EB/OL)\]', text, re.IGNORECASE):
                item['type'] = 'reference_item'
            else:
                # If it looks like a new heading, stop reference mode
                if any(re.match(patterns[k], text, re.IGNORECASE) for k in ['heading1', 'heading2', 'heading3', 'abstract']):
                     is_in_references = False
                     # Fall through to normal checks below
                else:
                    # Assume continuation or unrecognized reference item
                    # For now, if we are in references section and it's not a heading, assume it's a reference item
                    # But user asked for specific regex radar.
                    # Let's be strict: if it matches radar, mark it.
                    # If it doesn't match radar but we are in reference section?
                    # Maybe it's a multiline reference.
                    # Let's keep marking as reference_item for now to be safe, unless it matches other headers.
                    item['type'] = 'reference_item'
            
            if item['type'] == 'reference_item':
                structure.append(item)
                continue

        # Check other types
        if re.match(patterns['abstract'], text, re.IGNORECASE):
            item['type'] = 'abstract'
        elif re.match(patterns['keywords'], text, re.IGNORECASE):
            item['type'] = 'keywords'
        # Check Headings from Deepest to Shallowest to prevent partial matching
        # e.g. 1.1.1 matches 1.1 regex if checked first
        elif re.match(patterns['heading5'], text):
            item['type'] = 'heading5'
        elif re.match(patterns['heading4'], text):
            item['type'] = 'heading4'
        elif re.match(patterns['heading3'], text):
            item['type'] = 'heading3'
        elif re.match(patterns['heading2'], text):
            item['type'] = 'heading2'
        elif re.match(patterns['heading1'], text):
            item['type'] = 'heading1'
        elif re.match(patterns['footnote'], text):
            item['type'] = 'footnote'
            
        structure.append(item)
        
    return structure


# --------------------------------------------------------------------------------
# API Endpoints
# --------------------------------------------------------------------------------

@app.post("/analyze")
async def analyze_document_endpoint(file: UploadFile = File(...)):
    if not file.filename.endswith(".docx"):
        raise HTTPException(status_code=400, detail="Invalid file format")
        
    file_id = str(uuid.uuid4())
    temp_path = TEMP_DIR / f"{file_id}.docx"
    
    try:
        with temp_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        logger.error(f"Failed to save temp file: {e}")
        raise HTTPException(status_code=500, detail="Failed to save file")
        
    try:
        doc = Document(str(temp_path))
        structure = analyze_structure(doc)
        return {
            "file_id": file_id,
            "filename": file.filename,
            "structure": structure,
            "message": "Analysis successful"
        }
    except Exception as e:
        logger.error(f"Analysis failed: {e}")
        if temp_path.exists():
            temp_path.unlink()
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


def apply_reference_numbering(paragraph, index, numbering_style='[1]'):
    """
    智能参考文献序号生成
    """
    text = paragraph.text.strip()
    
    # Remove existing numbering prefix if any (e.g. "1.", "[1]", "(1)")
    # Pattern covers: 
    # ^\[\d+\]\s* -> [1] 
    # ^\d+\.\s* -> 1. 
    # ^\(\d+\)\s* -> (1)
    clean_text = re.sub(r'^(\[\d+\]|\d+\.|\(\d+\))\s*', '', text)
    
    # Generate new prefix
    prefix = ""
    if numbering_style == '[1]':
        prefix = f"[{index}] "
    elif numbering_style == '1.':
        prefix = f"{index}. "
    elif numbering_style == '(1)':
        prefix = f"({index}) "
    
    # Update paragraph content
    # We need to be careful with runs. 
    # Simplest way: insert prefix at start of first run, or create new run.
    if len(paragraph.runs) > 0:
        paragraph.runs[0].text = prefix + paragraph.runs[0].text.lstrip()
        # Remove original prefix from first run text if it was part of it? 
        # Actually, clean_text regex above operated on full text. 
        # If we just prepend, we might have double numbering if original numbering was split across runs.
        # Safe way: Clear paragraph and add new run with full text? 
        # NO, we must preserve formatting of the rest of the reference (e.g. italics for journal title).
        
        # Complex approach: 
        # 1. Identify where the numbering ends in the runs.
        # 2. Remove it.
        # 3. Insert new numbering.
        
        # Heuristic: Numbering is usually in the first run.
        # Let's try to strip pattern from the start of the first run.
        first_run_text = paragraph.runs[0].text
        match = re.match(r'^(\[\d+\]|\d+\.|\(\d+\))\s*', first_run_text)
        if match:
            paragraph.runs[0].text = first_run_text[match.end():]
        
        # If numbering was not in first run (rare), we might prepend to existing numbering.
        # But let's assume standard case.
        
        # Prepend new prefix
        paragraph.runs[0].text = prefix + paragraph.runs[0].text
    else:
        paragraph.add_run(prefix + clean_text)


@app.post("/generate")
async def generate_document_endpoint(
    file_id: str = Form(...),
    settings: str = Form(...), 
    structure: str = Form(...) 
):
    temp_path = TEMP_DIR / f"{file_id}.docx"
    if not temp_path.exists():
        raise HTTPException(status_code=404, detail="File session expired or not found")
        
    try:
        config = json.loads(settings)
        struct_map = {item['index']: item['type'] for item in json.loads(structure)}
        
        doc = Document(str(temp_path))
        
        # Reference Numbering Counter
        ref_counter = 1
        ref_numbering_style = config.get('reference_item', {}).get('numberingStyle', '[1]') # Default [1]

        # Set Page Margins
        for section in doc.sections:
            section.top_margin = Cm(2.5)
            section.bottom_margin = Cm(2.5)
            section.left_margin = Cm(2.5)
            section.right_margin = Cm(2.5)
        
        # Apply Styles
        for idx, para in enumerate(doc.paragraphs):
            if idx not in struct_map:
                continue
                
            p_type = struct_map[idx]
            text = para.text.strip() # Full content preservation
            
            # Skip processing if noise
            if not text: 
                continue

            # Special: Keep Original - Skip all formatting
            if p_type == 'keep_original':
                # Just continue to next paragraph without applying any formatting
                continue

            # Apply Settings based on Type
            type_config = config.get(p_type, config.get('body')) # Fallback to body if not found
            
            # Alignment Application
            align_map = {
                'left': WD_PARAGRAPH_ALIGNMENT.LEFT,
                'center': WD_PARAGRAPH_ALIGNMENT.CENTER,
                'right': WD_PARAGRAPH_ALIGNMENT.RIGHT,
                'justify': WD_PARAGRAPH_ALIGNMENT.JUSTIFY
            }
            
            user_align = type_config.get('alignment')
            if user_align and user_align in align_map:
                para.paragraph_format.alignment = align_map[user_align]
            else:
                # Fallback defaults
                if p_type in ['paper_title', 'author_info', 'reference_header', 'heading1']:
                    para.paragraph_format.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
                elif p_type in ['heading2', 'heading3', 'heading4', 'heading5', 'reference_item', 'footnote']:
                    para.paragraph_format.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT
                else:
                    para.paragraph_format.alignment = WD_PARAGRAPH_ALIGNMENT.JUSTIFY
            
            # Apply Formatting
            # Add keepWithNext for headings
            if p_type.startswith('heading'):
                type_config['keepWithNext'] = True
            
            # Special Handling for "查重报告" -> Page Break
            if p_type == 'reference_header' and '查重报告' in text:
                doc.add_page_break()

            apply_paragraph_formatting(para, type_config)
            
            # Special Indent for Reference Items
            if p_type == 'reference_item':
                # Hanging Indent Logic
                hanging = type_config.get('hangingIndent', True) 
                if hanging:
                    set_hanging_indent(para, indent_cm=0.74)
                else:
                    para.paragraph_format.first_line_indent = 0
                    para.paragraph_format.left_indent = 0
                
                # Smart Numbering (New V7.0)
                apply_reference_numbering(para, ref_counter, ref_numbering_style)
                ref_counter += 1
            
            # Font Application
            # Hardcode bold for headings/title
            is_bold = p_type in ['paper_title', 'heading1', 'heading2', 'heading3', 'heading4', 'heading5', 'reference_header']
            
            # Kerning
            kerning = type_config.get('kerning', 0)

            for run in para.runs:
                set_composite_font(
                    run, 
                    type_config['fontEn'], 
                    type_config['fontCn'], 
                    type_config['size'],
                    bold=is_bold,
                    kerning=kerning
                )
            
            # Post-processing: Bold prefixes for Abstract/Keywords
            if p_type in ['abstract', 'keywords']:
                prefix_match = re.match(r'^(Abstract|摘要|摘\s+要|Keywords|关键词)[:：]?', text, re.IGNORECASE)
                if prefix_match and len(para.runs) > 0:
                    para.runs[0].bold = True
            
            # Post-processing: Citation Superscript for Body
            if p_type == 'body':
                apply_superscript_citation(para)
            
            # Post-processing: Figure/Table Captions (V4.0)
            if p_type == 'body':
                if re.match(r'^(图|表)\s*\d+', text) and len(text) < 50:
                    para.paragraph_format.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
                    for run in para.runs:
                        run.font.size = Pt(10.5) # 小五

        # Clean up: Remove ALL empty paragraphs (Noise Removal)
        # Iterate backwards to avoid index shifting issues affecting the iteration itself
        for i in range(len(doc.paragraphs) - 1, -1, -1):
            if not doc.paragraphs[i].text.strip():
                p = doc.paragraphs[i]
                p._element.getparent().remove(p._element)
        
        # Table Alignment
        for table in doc.tables:
            table.alignment = WD_TABLE_ALIGNMENT.CENTER

        if config.get('threeLineTable', False):
            for table in doc.tables:
                set_border(table)
                for row in table.rows:
                    for cell in row.cells:
                        for paragraph in cell.paragraphs:
                            apply_paragraph_formatting(paragraph, {'lineSpacingVal': 1.25})
                            for run in paragraph.runs:
                                set_composite_font(run, "Times New Roman", "SimSun", 10.5) 

        output_filename = f"{file_id}_formatted.docx"
        output_path = OUTPUT_DIR / output_filename
        doc.save(output_path)
        
        return FileResponse(
            output_path, 
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document", 
            filename="formatted_paper.docx"
        )

    except Exception as e:
        logger.error(f"Generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/smart_format_parser")
async def smart_format_parser(
    text: str = Form(...),
):
    """
    Smartly extract formatting rules from unstructured text description.
    """
    rules = {}
    
    # 1. Abstract Word Count
    abstract_match = re.search(r'摘要\D*(\d+)\D*字', text)
    if abstract_match:
        rules['abstract_limit'] = int(abstract_match.group(1))
        
    # 2. Heading Formats (Heuristic)
    if '第一章' in text:
        rules['heading1_style'] = 'Chinese Chapter' # e.g. 第一章
    elif re.search(r'1\s+引言', text):
        rules['heading1_style'] = 'Decimal' # e.g. 1 引言
        
    # 3. Reference Style
    if 'GB/T 7714' in text or '国标' in text:
        rules['reference_style'] = 'gb7714'
    elif 'APA' in text:
        rules['reference_style'] = 'apa'
    elif 'MLA' in text:
        rules['reference_style'] = 'mla'
    elif 'IEEE' in text:
        rules['reference_style'] = 'ieee'
        
    # 4. Font & Size
    # Look for "正文" + "宋体" / "小四"
    if '宋体' in text:
        rules['body_font_cn'] = 'SimSun'
    
    # Enhanced Font Size Detection (V8.0)
    # Map common Chinese font size names to a temporary string or direct value
    # Regex to capture font size keywords
    font_size_pattern = r'(初号|小初|一号|小一|二号|小二|三号|小三|四号|小四|五号|小五|六号|小六|七号|八号)'
    # Look for "正文" near a font size
    # Heuristic: "正文" ... "小四"
    body_size_match = re.search(r'正文.*?' + font_size_pattern, text)
    if not body_size_match:
        # Try looser match: just finding a size if text is short
        body_size_match = re.search(font_size_pattern, text)
        
    if body_size_match:
        # Return the Chinese string directly to frontend, let frontend handle the mapping
        # This keeps backend logic cleaner and frontend mapping centralized
        rules['body_size'] = body_size_match.group(1) 
    elif '12pt' in text or '12磅' in text:
        rules['body_size'] = 12
    elif '10.5pt' in text or '10.5磅' in text:
        rules['body_size'] = 10.5
        
    # 5. Line Spacing
    # Look for "行距" + "20磅" / "1.5倍"
    spacing_match = re.search(r'行距\D*(\d+(\.\d+)?)', text)
    if spacing_match:
        val = float(spacing_match.group(1))
        if val < 5: # Likely multiple
            rules['line_spacing_type'] = 'multiple'
            rules['line_spacing_val'] = val
        else: # Likely points
            rules['line_spacing_type'] = 'fixed'
            rules['line_spacing_val'] = val
            
    return {"rules": rules}


@app.post("/sort_references")
async def sort_references_endpoint(
    file_id: str = Form(...),
    structure: str = Form(...) # Current structure (might be modified by user)
):
    """
    Sort references based on GB/T 7714-2015 (Appearance Order)
    """
    
    temp_path = TEMP_DIR / f"{file_id}.docx"
    if not temp_path.exists():
        raise HTTPException(status_code=404, detail="File session expired")
        
    try:
        struct_list = json.loads(structure)
        doc = Document(str(temp_path))
        
        # 1. Identify Reference Items in Structure
        ref_items = [item for item in struct_list if item['type'] == 'reference_item']
        if not ref_items:
            return {"message": "No references found", "structure": struct_list}
            
        # Map current index in list (0-based) to its "Old Number" (1-based)
        
        # 2. Scan Body for Citations
        citation_order = [] 
        seen_indices = set()
        
        # Regex for [1], [1,2], [1-3]
        cite_pattern = re.compile(r'\[(\d+)\]')
        
        # Let's iterate doc.paragraphs with index
        for idx, para in enumerate(doc.paragraphs):
            # Check if this paragraph is a reference item
            is_ref = False
            for r in ref_items:
                if r['index'] == idx:
                    is_ref = True
                    break
            if is_ref: continue
            
            # Search for citations
            for match in cite_pattern.finditer(para.text):
                val = int(match.group(1)) - 1 # Convert [1] to 0-based index
                if 0 <= val < len(ref_items):
                    if val not in seen_indices:
                        citation_order.append(val)
                        seen_indices.add(val)
        
        # Add uncited items at the end
        for i in range(len(ref_items)):
            if i not in seen_indices:
                citation_order.append(i)
        
        # 3. Create Mapping: Old Index -> New Index
        old_to_new = {old_idx: new_idx for new_idx, old_idx in enumerate(citation_order)}
        
        # 4. Update Body Text (Replace [N] with [M])
        for idx, para in enumerate(doc.paragraphs):
            # Skip refs
            is_ref = False
            for r in ref_items:
                if r['index'] == idx:
                    is_ref = True
                    break
            if is_ref: continue
            
            # Replace logic
            def replace_cite(match):
                old_val = int(match.group(1)) - 1
                if old_val in old_to_new:
                    new_val = old_to_new[old_val] + 1
                    return f"[{new_val}]"
                return match.group(0)
            
            new_text = cite_pattern.sub(replace_cite, para.text)
            if new_text != para.text:
                para.text = new_text 
        
        # 5. Reorder Structure List
        new_ref_items = [ref_items[old_idx] for old_idx in citation_order]
        
        ref_indices = [r['index'] for r in ref_items]
        # Extract text from doc
        original_texts = [doc.paragraphs[i].text for i in ref_indices]
        
        # New texts in order
        new_texts = [original_texts[old_idx] for old_idx in citation_order]
        
        # Apply new texts to doc paragraphs
        for i, doc_idx in enumerate(ref_indices):
            doc.paragraphs[doc_idx].text = new_texts[i]
            # Also update structure item text
            for item in struct_list:
                if item['index'] == doc_idx:
                    item['text'] = new_texts[i]
                    break
        
        # Save modified doc
        doc.save(str(temp_path))
        
        return {"message": "Sorted successfully", "structure": struct_list}

    except Exception as e:
        logger.error(f"Sort error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/")
def read_root():
    return {"message": "Welcome to the Paper Formatter API v4"}
