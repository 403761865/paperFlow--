import docx
import requests

# Create a test document
doc = docx.Document()
doc.add_paragraph("Hello World")
doc.add_paragraph("This is a test paragraph.")
doc.save("test_doc.docx")

# Upload
url = "http://127.0.0.1:8000/upload"
files = {'file': open('test_doc.docx', 'rb')}
try:
    response = requests.post(url, files=files)
    print("Status Code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Error:", e)
