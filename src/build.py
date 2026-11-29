import os
s=open('ui.html').read()
s=s.replace('//ENGINE',open('engine.js').read()).replace('//APP',open('app.js').read())
open('index.html','w').write(s)
# Telegram / GitHub Pages build: full document + Telegram SDK
os.makedirs('dist',exist_ok=True)
head='<!doctype html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<script src="https://telegram.org/js/telegram-web-app.js"></script>\n'
i=s.index('<style>'); j=s.index('</style>')+len('</style>')
body=s[:i].replace('<meta name="claude:viewport-fit-sides" content="cover">','')
t=head+body+s[i:j]+'\n<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);box-sizing:border-box}body{margin:0}img{max-width:100%}</style>\n</head>\n<body>\n'+s[j:]+'\n</body>\n</html>\n'
open('dist/index.html','w').write(t)
print(len(s),len(t))
