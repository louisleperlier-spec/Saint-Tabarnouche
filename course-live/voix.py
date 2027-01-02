"""Découpe les enregistrements du présentateur (l0.mp3 … + lots.json, voir lots.mjs) en une réplique par fichier.
Usage : python3 voix.py dossier. Voix ElevenLabs, eleven_v4, ton crié : Ti-Guy = « Pascal », Ginette (g-) = « Julie », annonceur anglais (en-) = « David - Sports Arena Announcer ».
Les coupes : parmi tous les silences, on garde la suite qui colle le mieux à la longueur de chaque texte."""
import re, subprocess, sys, json, pathlib
ici = pathlib.Path(__file__).parent; src = pathlib.Path(sys.argv[1]); sortie = ici.parent / 'course/voix'; sortie.mkdir(parents=True, exist_ok=True); durees = json.loads((ici / 'src/durees.json').read_text())
def duree(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout)
def attendu(t): return 0.25 + 0.058 * len(re.sub(r'[ !?.,]', '', t.replace('BUUUUUT', ''))) + 0.16 * len(re.findall('[!?,]', t)) + (0.9 if 'BUUUUUT' in t else 0)
for i, lot in enumerate(json.loads((src / 'lots.json').read_text())):
    f = src / f'l{i}.mp3'; D = duree(f); e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', 'silencedetect=n=-35dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    a = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', e)]; b = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]; S = [(x, y) for x, y in zip(a, b) if x > 0.2 and y < D - 0.2]
    P = [(0, 0)] + S + [(D, D)]; T = lot['textes']; k = D / sum(attendu(t) + 0.35 for t in T); INF = 1e9; n = len(P); best = [[INF] * n for _ in range(len(T) + 1)]; de = {}; best[0][0] = 0
    for j, t in enumerate(T):
        for q in range(1, n):
            for p in range(q):
                if best[j][p] < INF:
                    l = P[q][0] - P[p][1]; w = attendu(t) * k; s = P[q][1] - P[q][0]; c = best[j][p] + ((l - w) / (0.35 * w)) ** 2 + (0 if q == n - 1 else 6 * max(0, 0.45 - s) / 0.45)
                    if c < best[j + 1][q]: best[j + 1][q] = c; de[j + 1, q] = p
    q = n - 1; bornes = []
    for j in range(len(T), 0, -1): p = de[j, q]; bornes.append((P[p][1], P[q][0])); q = p
    bornes.reverse()
    for id, t, (x, y) in zip(lot['ids'], T, bornes):
        o = sortie / f'{id}.mp3'; x = max(0, x - 0.04); y = min(D, y + 0.1)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{x:.3f}', '-t', f'{y - x:.3f}', '-i', str(f), '-af', f'loudnorm=I=-14:TP=-1.5,afade=t=in:d=0.02,afade=t=out:st={max(0, y - x - 0.06):.3f}:d=0.06', '-ac', '1', '-ar', '44100', '-b:a', '56k', str(o)], check=True)
        durees[id] = round(y - x, 2); print(i, f'{x:6.2f} {y:6.2f} {y - x:5.2f} att {attendu(t) * k:4.2f}', id, t)
(ici / 'src/durees.json').write_text(json.dumps(durees))
