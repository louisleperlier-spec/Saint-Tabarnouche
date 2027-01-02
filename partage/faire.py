"""Prépare le dossier à donner : les 3 lives (douane, grizzly, pieds) en version Saint-T et en version neutre.
   python3 partage/faire.py <dossier de sortie>     (npm install dans grizzly-live et pieds-live d'abord)
Chaque remplacement est vérifié : si un texte du jeu a changé, le script arrête au lieu de laisser passer un nom."""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
R = Path(__file__).resolve().parent.parent; OUT = Path(sys.argv[1])
DONATEURS = re.compile(r"dy28|nana\.onyx|yanis|augustin|\bhnz\b|\blexi\b|\bcora\b|\braph\b", re.I)
NEUTRE = re.compile(r"tabar(?!na[ckq])|saint[-. ]?t\b|\bst[- ]t\b|stfolie|stdouane|louis|doudou|nasta|\bmaire\b", re.I)
CLE = re.compile(r"euler_[\w-]{12,}|sk_[0-9a-f]{20,}|apiKey[:=]\s*['\"][\w-]{8,}")

def change(f, paires):
    s = f.read_text('utf8')
    for a, b in paires:
        if a not in s: sys.exit(f"{f.name} : introuvable : {a[:70]}")
        s = s.replace(a, b)
    f.write_text(s, 'utf8')

def faire(nom, neutre):
    T = Path(tempfile.mkdtemp()); ici = lambda *p: T.joinpath(*p)
    for d in ['douane', 'pieds', 'grizzly', 'lives', 'bye-live', 'club-live', 'course-live', 'train-live', 'grizzly-live', 'pieds-live']:
        shutil.copytree(R / d, ici(d), ignore=shutil.ignore_patterns('node_modules'))
    for d in ['grizzly-live', 'pieds-live']: ici(d, 'node_modules').symlink_to(R / d / 'node_modules')
    for f in ['douane.html', 'grizzly.webmanifest', 'pieds.webmanifest', 'lives.html', 'lives.webmanifest']: shutil.copy(R / f, ici(f))
    D, H, J = ici('douane.html'), ici('douane/hud-douane.js'), ici('douane/douane.js'); G, P = ici('grizzly-live/src'), ici('pieds-live/src')

    # Dans les deux versions : aucun pseudo de donateur, aucun compte par défaut, un son de don sans voix.
    s = D.read_text('utf8'); faux = [('mimi', "Dans cette ville la patinoire ouvre à 6 h"), ('gab', "Dans cette ville on soupe au déjeuner"), ('kev', "Dans cette ville tout le monde déneige en pyjama"), ('lea', "Dans cette ville le macaroni est gratuit"), ('jo', "Dans cette ville on va à l'école en motoneige"), ('sam', "Dans cette ville la poutine coule des fontaines"), ('eve', "Dans cette ville le facteur est un castor"), ('tiguy', "Dans cette ville la piste de ski est ouverte 24 h"), ('noah', "Dans cette ville les motoneiges ont le droit de passage"), ('zoe', "Dans cette ville on va sur la Lune le dimanche")]
    s, n = re.subn(r"const U=\[\[.*?\]\];", lambda m: 'const U=' + json.dumps(faux, ensure_ascii=False) + ';', s, count=1); assert n == 1; D.write_text(s, 'utf8')
    change(D, [("||'saint.tabarnouche'", "||''"), ("user:'saint.tabarnouche'", "user:''"), ("'@saint.tabarnouche'", "'@ton.douanier'"), ("HUD.meilleur('saint.tabarnouche'", "HUD.meilleur('ton.pseudo'"), ('>@saint.tabarnouche<', '>@ton.douanier<'), ("'DY28'", "'RECRUTEUR'"), ("?'dy28'", "?'recruteur'"), ('DY28 a signé', 'Le patron a signé')])
    change(H, [("chef: 'dy28'", "chef: 'recruteur'"), ('@saint.tabarnouche', '@ton.pseudo')])
    change(J, [(" comme la vidéo « Entrevue d'embauche avec DY28 »", ''), ("'DY28'", "'BUREAU'")])
    change(G / 'page.js', [("user: 'saint.tabarnouche'", "user: ''")]); change(P / 'page.js', [("user: 'saint.tabarnouche'", "user: ''")])
    for g in (G, P): change(g / 'page.html', [('href="lives.html"', 'href="index.html"')])
    change(D, [(" (c'est la même que pour le doorman, le train et Saint-T en folie)", " (c'est la même pour les 3 lives)")]); change(G / 'page.html', [('que pour le doorman et la course', 'pour les 3 lives')]); change(P / 'page.html', [('que pour la course et le doorman', 'pour les 3 lives')])
    change(D, [('href="lives.html"', 'href="index.html"')]); change(ici('lives.html'), [("|| 'saint.tabarnouche'", "|| ''")]); change(ici('lives.webmanifest'), [('lives.html', 'index.html')])
    for f in ['grizzly', 'pieds']: change(ici(f + '.webmanifest'), [(f'"/{f}.html"', f'"{f}.html"'), (f'"/{f}/', f'"{f}/')])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='0.28*exp(-5*t)*(sin(2*PI*1047*t)+0.5*sin(2*PI*2094*t))+0.28*gt(t,0.14)*exp(-5*(t-0.14))*(sin(2*PI*1568*t)+0.4*sin(2*PI*3136*t))':d=1.3:s=44100", '-b:a', '128k', str(ici('douane/sons/don.mp3'))], check=True)

    if neutre:
        V, VM = 'LE VILLAGE', 'le village'
        change(D, [('Douane de Noël — Saint-Tabarnouche', 'Douane de Noël'), ('DOUANE DE NOËL · SAINT-T', 'DOUANE DE NOËL'), ('PASSEPORT · SAINT-TABARNOUCHE', 'PASSEPORT'), ('SAINT-TABARNOUCHE · N°', 'DOSSIER N°'), ('La douane de Saint-Tabarnouche', 'La douane du village'),
            ('douanier de Saint-Tabarnouche', 'douanier du village'), ('recruteur de Saint-Tabarnouche', 'recruteur du village'), ('douane de Saint-Tabarnouche', 'douane du village'),
            ('{m}, Saint-T en a ben besoin', f'{{m}}, {VM} en a ben besoin'), ('Saint-Tabarnouche manquait', 'Le village manquait'), ('pantoute à Saint-T.', 'pantoute au village.'), ('illégal à Saint-Tabarnouche', 'illégal au village'), ('permis à Saint-Tabarnouche', 'permis au village'), ('Le maire a dit non', 'Le patron a dit non'),
            ('Conducteur du train macaroni', 'Conducteur de train'), ('Garde du château de glace', 'Garde de nuit'), ('Barista du Tim-Tab', 'Barista'), ('Secrétaire du maire', 'Facteur'), ('Caissier du Tabarco', 'Caissier'), ('ALLÔ DOUDOU !', 'MERCI POUR LA ROSE !'),
            ("if(/all[oô]\\s*doudou/i.test(event.comment||'')&&Date.now()-(window._dd||0)>6000){window._dd=Date.now();big('MERCI POUR LA ROSE !',2600,'pill');}", ''), ('stdouane-conn', 'lives-douane'), ('stfolie-conn', 'lives-conn')])
        change(H, [('« Douane de Saint-Tabarnouche » (10 déc)', '« Douane »'), ("DE SAINT-TABARNOUCHE'", "DU VILLAGE'")]); change(ici('douane/hud-douane.css'), [('« Douane de Saint-Tabarnouche » (10 déc)', '« Douane »')])
        s = H.read_text('utf8'); s = re.sub(r'all[ôo] doudou', 'Rose', s, flags=re.I); H.write_text(s, 'utf8')
        change(J, [('« Douane de Noël » de Saint-Tabarnouche', '« Douane de Noël »'), ("'VILLE DE SAINT-TABARNOUCHE'", "'ENTREVUES'"), ("'SAINT-TABARNOUCHE'", f"'{V}'"), ("'SAINT-T'", "'VILLAGE'")])
        change(G / 'page.js', [('stfolie-conn', 'lives-conn')]); change(G / 'page.html', [('Le grizzly en tabarnouche', 'Le grizzly'), ('Grizzly Saint-T', 'Grizzly')])
        change(G / 'regles.mjs', [("  ['tabar', /(tabarnouche|tabarnou|saint[- ]t\\b)/i, 0.25],\n", ''), ('|allo doudou', '')]); change(G / 'repliques.mjs', [("  tabar_o: \"T'as dit tabarnouche ? T'es de la place. J'touche pas à ça.\", tabar_n: \"Tabarnouche, que tu vas être bon !\",\n", '')])
        d = json.loads((G / 'durees.json').read_text()); [d.pop(k) for k in ('tabar_o', 'tabar_n')]; (G / 'durees.json').write_text(json.dumps(d)); [ici('grizzly/voix', k + '.mp3').unlink() for k in ('tabar_o', 'tabar_n')]
        # Les 3 chansons sans paroles seulement : les 6 autres chantent « tabarnouche ».
        s = (P / 'regles.mjs').read_text('utf8'); s, n = re.subn(r"export const TOUNES = \[\n.*?\n\]", "export const TOUNES = [\n  ['reel', 'Le reel de la cuisine'], ['turbo', 'Turbo bottines'], ['disco', 'Disco du dépanneur']\n]", s, flags=re.S); assert n == 1; (P / 'regles.mjs').write_text(s, 'utf8')
        for f in ici('pieds/tounes').iterdir():
            if f.stem not in ('reel', 'turbo', 'disco'): f.unlink()
        change(P / 'page.js', [("|| 'gauche'", "|| 'reel'"), ('Remettre celles de Saint-T', 'Remettre celles du jeu'), ('stfolie-conn', 'lives-conn')]); change(P / 'page.html', [('Pieds Saint-T', 'Pieds'), ('9 chansons de Saint-Tabarnouche', '3 chansons')])
        change(ici('grizzly.webmanifest'), [('Le grizzly en tabarnouche', 'Le grizzly'), ('Grizzly Saint-T', 'Grizzly')]); s = ici('pieds.webmanifest').read_text('utf8'); ici('pieds.webmanifest').write_text(re.sub(r'(,? (de )?Saint-T(abarnouche)?)', '', s), 'utf8')
        change(ici('lives.html'), [('Les 3 lives de Saint-Tabarnouche', 'Les 3 lives'), ('Lives Saint-T', 'Lives'), ('Le grizzly en tabarnouche', 'Le grizzly'), ('stfolie-conn', 'lives-conn'), ('stdouane-conn', 'lives-douane')]); change(ici('lives.webmanifest'), [('Les 3 lives de Saint-Tabarnouche', 'Les 3 lives'), ('Lives Saint-T', 'Lives')])
        if (R / 'partage/images-neutres').is_dir(): shutil.copytree(R / 'partage/images-neutres', ici('lives'), dirs_exist_ok=True)

    for g in ['grizzly-live', 'pieds-live']: subprocess.run(['node', 'build.mjs'], cwd=ici(g), check=True)
    X = OUT / nom; shutil.rmtree(X, ignore_errors=True); X.mkdir(parents=True)
    for d in ['douane', 'grizzly', 'pieds', 'lives']: shutil.copytree(ici(d), X / d)
    for f in ['douane.html', 'grizzly.html', 'pieds.html', 'grizzly.webmanifest', 'pieds.webmanifest', 'lives.webmanifest']: shutil.copy(ici(f), X / f)
    shutil.copy(ici('lives.html'), X / 'index.html'); shutil.rmtree(T)

    # Dernier contrôle (le sacre « tabarnak » reste dans le filtre de mots de la douane) sur les fichiers livrés, noms de fichiers compris.
    mal = []
    for f in X.rglob('*'):
        t = f.name + '\n' + (f.read_text('utf8') if f.suffix in ('.html', '.js', '.css', '.webmanifest') and f.name != 'three.min.js' else '')
        for r in [DONATEURS, CLE] + ([NEUTRE] if neutre else [re.compile('louis', re.I)]): mal += [f"{f.relative_to(OUT)} : …{t[max(0, m.start() - 40):m.end() + 40]!r}" for m in r.finditer(t)]
    if mal: sys.exit('Il reste des noms :\n' + '\n'.join(mal[:40]))
    print(nom, 'prêt,', sum(f.stat().st_size for f in X.rglob('*') if f.is_file()) // 1024, 'Ko')

faire('1-version-Saint-T', False); faire('2-version-neutre', True)
shutil.copy(R / 'partage/LISEZ-MOI.txt', OUT / 'LISEZ-MOI.txt')
