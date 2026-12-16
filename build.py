"""Bygger de fire spillene: fletter felles lyd/intro (src/kk.js) inn i hver kildefil og skriver <spill>/index.html."""
import os
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
kk = open(os.path.join(src, 'kk.js'), encoding='utf-8').read()
au = open(os.path.join(src, 'ag_audio.js'), encoding='utf-8').read()
for name in ['avisruta', 'karate-kaare', 'breakdance', 'kommando-knut']:
    s = open(os.path.join(src, name + '.html'), encoding='utf-8').read().replace('/*AUDIO*/', au).replace('/*KK*/', kk)
    os.makedirs(os.path.join(here, name), exist_ok=True)
    open(os.path.join(here, name, 'index.html'), 'w', encoding='utf-8').write(s)
# felles startskjerm i roten: lenker til spillmappene
st = open(os.path.join(src, 'start.html'), encoding='utf-8').read().replace('/*KK*/', kk).replace('/*LINKS*/', '')
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(st)
print('ok')
