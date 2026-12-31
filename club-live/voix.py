"""Découpe les deux enregistrements (a.mp3, b.mp3) en une réplique par fichier. Usage : python3 voix.py dossier
Voix : ElevenLabs « Felix | Quebec man on the street », baissée de 8 % pour un orignal."""
import re, subprocess, sys, json, pathlib
ici = pathlib.Path(__file__).parent; src = pathlib.Path(sys.argv[1]); sortie = ici.parent / 'club/voix'
ids = re.findall(r"(?:^|, |\s{2})(\w+): (?=[\"'])", (ici / 'src/repliques.mjs').read_text().split('const R = {')[1].split('\n};')[0])
A = ids[:24]; B = ids[24:]; durees = {}
def coupes(f, mini, plus=()):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', f'silencedetect=n=-38dB:d={mini}', '-f', 'null', '-'], capture_output=True, text=True).stderr
    d = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', e)]; g = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]
    return sorted([(a + b) / 2 for a, b in zip(d, g)] + list(plus))
for f, noms, c in (('a.mp3', A, coupes(src / 'a.mp3', 0.49)), ('b.mp3', B, coupes(src / 'b.mp3', 0.39, [float(x) for x in sys.argv[2:4]]))):
    assert len(c) == len(noms) - 1, (f, len(c), len(noms)); bornes = [0, *c, 999]
    for i, n in enumerate(noms):
        o = sortie / f'{n}.mp3'; t = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(bornes[i]), '-to', str(bornes[i + 1]), '-i', str(src / f), '-af', f'aresample=44100,{t},areverse,{t},areverse,asetrate=40572,aresample=44100,loudnorm=I=-15:TP=-1.5', '-ac', '1', '-ar', '44100', '-b:a', '64k', str(o)], check=True)
        durees[n] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(o)], capture_output=True, text=True).stdout), 2)
(ici / 'src/durees.json').write_text(json.dumps(durees)); print(durees)
