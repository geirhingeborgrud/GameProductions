"""Bygger de fire spillene: fletter felles lyd/intro (src/kk.js) inn i hver kildefil og skriver <spill>/index.html."""
import os
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
kk = open(os.path.join(src, 'kk.js'), encoding='utf-8').read()
au = open(os.path.join(src, 'ag_audio.js'), encoding='utf-8').read()
for name in ['avisruta', 'karate-kaare', 'breakdance', 'hv-gubbs', 'trollgruva']:
    s = open(os.path.join(src, name + '.html'), encoding='utf-8').read().replace('/*AUDIO*/', au).replace('/*KK*/', kk)
    os.makedirs(os.path.join(here, name), exist_ok=True)
    open(os.path.join(here, name, 'index.html'), 'w', encoding='utf-8').write(s)
# felles startskjerm i roten: lenker til spillmappene
st = open(os.path.join(src, 'start.html'), encoding='utf-8').read().replace('/*KK*/', kk).replace('/*LINKS*/', '')
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(st)
# dist/: det som legges ut på Netlify (startskjermen og de fire spillene, uten kildene)
import shutil
dist = os.path.join(here, 'dist')
shutil.rmtree(dist, ignore_errors=True)
os.makedirs(dist)
shutil.copy(os.path.join(here, 'index.html'), dist)
for name in ['avisruta', 'karate-kaare', 'breakdance', 'hv-gubbs', 'trollgruva']:
    shutil.copytree(os.path.join(here, name), os.path.join(dist, name))
open(os.path.join(dist, '_redirects'), 'w').write('/kommando-knut/*  /hv-gubbs/:splat  301\n')
print('ok')
