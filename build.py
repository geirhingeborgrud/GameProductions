"""Bygger spillene: fletter felles lyd/intro (src/kk.js) inn i hver kildefil og skriver <spill>/index.html."""
import os
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
kk = open(os.path.join(src, 'kk.js'), encoding='utf-8').read()
au = open(os.path.join(src, 'ag_audio.js'), encoding='utf-8').read()
for name in ['avisruta', 'karate-kaare', 'breakdance', 'hv-gubbs', 'solvgruva', 'ammodisken']:
    s = open(os.path.join(src, name + '.html'), encoding='utf-8').read().replace('/*AUDIO*/', au).replace('/*KK*/', kk)
    os.makedirs(os.path.join(here, name), exist_ok=True)
    open(os.path.join(here, name, 'index.html'), 'w', encoding='utf-8').write(s)
# felles startskjerm i roten: lenker til spillmappene
# partnere/<produsent>/: andre utvikleres spill, vist under egen logo på startskjermen
import json, html, re
def partners():
    out, hs, copies = [], [], []
    root = os.path.join(here, 'partnere')
    for prod in sorted(os.listdir(root)) if os.path.isdir(root) else []:
        pdir = os.path.join(root, prod)
        if prod.startswith(('_', '.')) or not os.path.isfile(os.path.join(pdir, 'produsent.json')): continue
        if not re.fullmatch(r'[a-z0-9-]+', prod): raise SystemExit('Ugyldig produsentmappe (bruk a-z, 0-9 og bindestrek): ' + prod)
        info = json.load(open(os.path.join(pdir, 'produsent.json'), encoding='utf-8'))
        cards = []
        for game in sorted(os.listdir(pdir)):
            gdir = os.path.join(pdir, game)
            if not os.path.isfile(os.path.join(gdir, 'spill.json')): continue
            if not re.fullmatch(r'[a-z0-9-]+', game): raise SystemExit('Ugyldig spillmappe: ' + prod + '/' + game)
            for need in ('index.html', 'logo.svg'):
                if not os.path.isfile(os.path.join(gdir, need)): raise SystemExit('Mangler ' + need + ' i partnere/' + prod + '/' + game)
            g = json.load(open(os.path.join(gdir, 'spill.json'), encoding='utf-8'))
            url = 'partnere/%s/%s/' % (prod, game)
            cards.append('<a class="game" href="%sindex.html"><img src="%slogo.svg" alt=""><span><b>%s</b>%s</span></a>' % (url, url, html.escape(g['navn']), html.escape(g.get('undertittel', ''))))
            if g.get('toppscore'): hs.append([g['navn'], g['toppscore'], []])
        if not cards: continue
        logo = '<img src="partnere/%s/logo.svg" alt="">' % prod if os.path.isfile(os.path.join(pdir, 'logo.svg')) else ''
        out.append('<section class="prod" aria-label="%s"><header>%s<div><b>%s</b><span>%s</span></div></header><nav>%s</nav></section>' % (html.escape(info['navn']), logo, html.escape(info['navn']), html.escape(info.get('slagord', '')), ''.join(cards)))
        copies.append(prod)
    return '\n'.join(out), hs, copies
psec, phs, pcopies = partners()
st = open(os.path.join(src, 'start.html'), encoding='utf-8').read().replace('/*KK*/', kk).replace('<!--PARTNERE-->', psec).replace('/*LINKS*/', 'window.KK_EXTRA_HS=' + json.dumps(phs, ensure_ascii=False) + ';' if phs else '')
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(st)
# dist/: det som legges ut på Netlify (startskjermen og de fire spillene, uten kildene)
import shutil
dist = os.path.join(here, 'dist')
shutil.rmtree(dist, ignore_errors=True)
os.makedirs(dist)
shutil.copy(os.path.join(here, 'index.html'), dist)
for name in ['avisruta', 'karate-kaare', 'breakdance', 'hv-gubbs', 'solvgruva', 'ammodisken']:
    shutil.copytree(os.path.join(here, name), os.path.join(dist, name))
for prod in pcopies:
    shutil.copytree(os.path.join(here, 'partnere', prod), os.path.join(dist, 'partnere', prod))
open(os.path.join(dist, '_redirects'), 'w').write('/kommando-knut/*  /hv-gubbs/:splat  301\n')
print('ok')
