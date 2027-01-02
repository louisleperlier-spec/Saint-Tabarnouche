"""Découpe les enregistrements (l0.mp3 … + lots.json, voir lots.mjs) en une réplique par fichier, et baisse la voix pour faire gros ours.
Usage : python3 voix.py dossier. Voix ElevenLabs David (vuQO43RkRtOSTHAy1FUe), eleven_v4. Même découpe que le Bye bye."""
import re, subprocess, sys, json, pathlib
ici = pathlib.Path(__file__).parent; src = pathlib.Path(sys.argv[1]); sortie = ici.parent / 'grizzly/voix'; sortie.mkdir(parents=True, exist_ok=True); durees = {}
def duree(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout)
def attendu(t): return 0.25 + 0.058 * len(re.sub(r'[ !?.,]', '', t)) + 0.16 * len(re.findall('[!?,.]', t))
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
    q = n - 1; bornes = []; sil = []
    for j in range(len(T), 0, -1): p = de[j, q]; bornes.append((P[p][1], P[q][0])); sil.append(P[q][1] - P[q][0]); q = p
    bornes.reverse(); dedans = [y - x for x, y in S if not any(abs(x - z) < 0.01 for _, z in bornes)]
    print(f'lot {i}: durée {D:.1f}, silences entre répliques min {min(sil[1:]):.2f}, silences internes max {max(dedans or [0]):.2f}')
    for id, t, (x, y) in zip(lot['ids'], T, bornes):
        o = sortie / f'{id}.mp3'; x = max(0, x - 0.05); y = min(D, y + 0.12); d = (y - x) / 0.87 / 1.1
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{x:.3f}', '-t', f'{y - x:.3f}', '-i', str(f), '-af', f'aresample=44100,asetrate={44100 * 0.87:.0f},aresample=44100,atempo=1.1,bass=g=5:f=130,loudnorm=I=-14:TP=-1.5,afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.07):.3f}:d=0.07', '-ac', '1', '-ar', '44100', '-b:a', '56k', str(o)], check=True)
        durees[id] = round(duree(o), 2); r = (y - x) / (attendu(t) * k); print(f'  {x:6.2f} {y:6.2f} {id}' + ('  ? ratio %.2f' % r if not 0.65 < r < 1.45 else ''))
(ici / 'src/durees.json').write_text(json.dumps(durees))
