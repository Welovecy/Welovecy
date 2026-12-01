import sys,urllib.request,re,html
def get(p):
    h=urllib.request.urlopen('http://localhost:3205'+p).read().decode()
    m=re.search(r'<main.*?</main>',h,re.S)
    b=m.group(0) if m else h
    b=re.sub(r'<(script|style)[^>]*>.*?</\1>','',b,flags=re.S)
    b=re.sub(r'<(br|/p|/h\d|/li|/div|/dt|/dd|/summary|/a)[^>]*>','\n',b)
    b=re.sub(r'<[^>]+>','',b); b=html.unescape(b)
    b=re.sub(r'\n\s*\n+','\n',b)
    return b
for p in sys.argv[1:]:
    print('#####',p); print(get(p))
