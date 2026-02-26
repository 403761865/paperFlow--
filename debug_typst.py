
import subprocess
import os
import tempfile

def test_typst_compile():
    print("=== 开始测试 Typst 编译 ===")
    
    # 1. 创建简单的 typst 内容
    typst_content = """
    #set page(paper: "a4")
    #set text(font: "SimSun")
    
    = 这是一个测试标题
    
    你好，Typst！这是一个测试段落。
    """
    
    try:
        # 2. 写入临时文件
        with tempfile.NamedTemporaryFile(suffix=".typ", delete=False, mode="w", encoding="utf-8") as tmp:
            tmp.write(typst_content)
            tmp_path = tmp.name
        
        print(f"临时文件已创建: {tmp_path}")
        
        # 3. 定义输出路径
        output_pdf = "test_output.pdf"
        if os.path.exists(output_pdf):
            os.remove(output_pdf)
            
        # 4. 执行命令
        cmd = ["typst", "compile", tmp_path, output_pdf]
        print(f"执行命令: {' '.join(cmd)}")
        
        result = subprocess.run(
            cmd,
            check=False, # 先不抛出异常，为了打印完整输出
            capture_output=True,
            text=True,
            encoding='utf-8', # 强制使用 utf-8 解码输出
            errors='replace' # 防止编码错误
        )
        
        print("-" * 20)
        print(f"Return Code: {result.returncode}")
        print(f"Stdout: {result.stdout}")
        print(f"Stderr: {result.stderr}")
        print("-" * 20)
        
        # 5. 检查结果
        if os.path.exists(output_pdf):
            size = os.path.getsize(output_pdf)
            print(f"PDF 生成成功: {output_pdf}, 大小: {size} 字节")
        else:
            print("PDF 文件未生成！")
            
    except Exception as e:
        print(f"发生异常: {str(e)}")
    finally:
        # 清理
        if 'tmp_path' in locals() and os.path.exists(tmp_path):
            os.remove(tmp_path)
            print("清理临时文件完成")

if __name__ == "__main__":
    test_typst_compile()
