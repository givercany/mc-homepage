#!/usr/bin/env python3
# 무료 샘플 PDF의 마지막 쪽(가격·남은 쪽수 안내)을 tools/sample/cta.html 로 다시 만든다.
import subprocess,pathlib,shutil,tempfile,json
from pypdf import PdfReader,PdfWriter
R=pathlib.Path(__file__).resolve().parent.parent
S=R/'wedding/guidebook-sample.pdf';H=R/'tools/sample/cta.html'
c=shutil.which('google-chrome') or shutil.which('chromium')
o=pathlib.Path(tempfile.mkdtemp())/'c.pdf'
subprocess.run([c,'--headless=new','--no-sandbox','--disable-gpu','--no-pdf-header-footer',f'--print-to-pdf={o}',H.as_uri()],check=True,stderr=subprocess.DEVNULL)
n=PdfReader(o)
assert len(n.pages)==1,'안내 쪽이 한 쪽을 넘었어요'
w=PdfWriter();r=PdfReader(S)
for p in r.pages[:-1]: w.add_page(p)
w.add_page(n.pages[0]);w.write(S)
print('샘플 PDF',len(r.pages),'쪽 다시 만듦')
