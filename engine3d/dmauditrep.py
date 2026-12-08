# Doomsday camera audit report: python dmauditrep.py  (reads out/dmaudit_*.json written by dmaudit.mjs)
import json, glob
d = []
for f in sorted(glob.glob('out/dmaudit_*.json')): d += json.load(open(f))
d.sort(key=lambda r: r['f']); bad = []
for r in d:
    why = []; s = r.get('subj', '')
    if s:
        ok = [a for a in r['acts'] if a['n'] in s and a['inF'] and not a['bl']]
        if not ok: why.append('SUBJ-MISSING' if not any(a['n'] in s and a['inF'] for a in r['acts']) else 'SUBJ-BLOCKED')
        else:
            h = max(a['hf'] for a in ok)
            if h < 0.12: why.append('tiny')
            if h > 0.75: why.append('huge')
    if r['nearFrac'] >= 0.35: why.append('near')
    if r['inside'] >= 2: why.append('inside')
    if r.get('below'): why.append('UNDERWATER')
    if why: bad.append((r['t'], r['cam'], why, r))
runs = []; cur = None
for t, c, w, r in bad:
    if cur and t - cur['t1'] <= 0.31: cur['t1'] = t; cur['w'] |= set(w)
    else: cur = {'t0': t, 't1': t, 'w': set(w), 'cam': c, 'r': r}; runs.append(cur)
print(len(d), 'samples', len(bad), 'bad = %d%%' % round(100 * len(bad) / max(1, len(d))))
for r in runs: print('%5.1f-%5.1f %s cam%s subj=%s acts=%s' % (r['t0'], r['t1'], sorted(r['w']), r['cam'], r['r'].get('subj'), [(a['n'], a['inF'], a['bl'], a['hf']) for a in r['r']['acts']]))
