#!/usr/bin/env python3
"""
Recorta y normaliza clips cortos de voz desde episodios o canciones locales
de La casa de perritos de Doozie y los registra en assets/sonidos/voces/voces.json.

Uso rápido (un clip):
  python3 scripts/extraer-voces.py clip \\
    --entrada "/ruta/al/episodio01.mp4" \\
    --personaje cremita \\
    --categoria alegria \\
    --nombre "cremita-que-rico" \\
    --inicio 00:04:12.5 \\
    --fin 00:04:14.1

Uso por lote (archivo JSON con lista de clips):
  python3 scripts/extraer-voces.py lote clips.json

Detectar momentos de diálogo limpios en un episodio:
  python3 scripts/extraer-voces.py detectar --entrada "/ruta/al/episodio01.mp4"
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOCES_DIR = ROOT / "assets" / "sonidos" / "voces"
MANIFEST_PATH = VOCES_DIR / "voces.json"

VALID_CHARS = [
    "doozie", "puggie", "juntos", "cremita", "perricaja",
    "ensueno", "brillo-de-mar", "musican", "pixelin", "hada-canina", "cruton",
]
VALID_CATS = ["saludo", "alegria", "vamos", "sorpresa"]


def load_manifest():
    if MANIFEST_PATH.exists():
        return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    return {"version": 1, "personajes": {c: {"saludo": [], "alegria": [], "vamos": []} for c in VALID_CHARS}}


def save_manifest(data):
    MANIFEST_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def probe_dur(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        text=True,
    ).strip()
    try:
        return float(out)
    except ValueError:
        return 0.0


def extract_one(src: Path, personaje: str, categoria: str, nombre: str, inicio: str, fin: str):
    if personaje not in VALID_CHARS:
        raise ValueError(f"Personaje inválido '{personaje}'. Opciones: {', '.join(VALID_CHARS)}")
    if categoria not in VALID_CATS:
        raise ValueError(f"Categoría inválida '{categoria}'. Opciones: {', '.join(VALID_CATS)}")
    if not src.exists():
        raise FileNotFoundError(f"No se encontró el archivo de entrada: {src}")

    safe_name = re.sub(r"[^a-z0-9_-]+", "-", nombre.lower()).strip("-")
    if not safe_name:
        raise ValueError("El nombre del clip no puede estar vacío.")
    out_file = VOCES_DIR / f"{safe_name}.mp3"
    tmp_wav = VOCES_DIR / f"._tmp_{safe_name}.wav"

    # Recortar + filtro suave de voz (reduce ruido grave de fondo) + quitar silencio inicial
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", str(inicio), "-to", str(fin),
            "-i", str(src),
            "-vn", "-ac", "1", "-ar", "44100",
            "-af", "highpass=f=90,silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.01",
            str(tmp_wav),
        ],
        check=True,
    )
    dur = probe_dur(tmp_wav)
    if dur < 0.08:
        tmp_wav.unlink(missing_ok=True)
        raise RuntimeError(f"El clip recortado '{safe_name}' quedó demasiado corto ({dur:.2f}s). Revisa inicio/fin.")

    fade_out = min(0.08, dur * 0.2)
    fade_start = max(0.01, dur - fade_out)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(tmp_wav),
            "-af", f"afade=t=in:st=0:d=0.012,afade=t=out:st={fade_start:.3f}:d={fade_out:.3f},loudnorm=I=-16:TP=-1.5:LRA=8",
            "-c:a", "libmp3lame", "-b:a", "128k", "-ac", "1", "-ar", "44100",
            str(out_file),
        ],
        check=True,
    )
    tmp_wav.unlink(missing_ok=True)

    manifest = load_manifest()
    char_map = manifest.setdefault("personajes", {}).setdefault(personaje, {"saludo": [], "alegria": [], "vamos": []})
    cat_list = char_map.setdefault(categoria, [])
    fname = out_file.name
    if fname not in cat_list:
        cat_list.append(fname)
    save_manifest(manifest)

    final_dur = probe_dur(out_file)
    print(f"OK {fname} ({final_dur:.2f}s) -> {personaje}.{categoria}")


def detect_segments(src: Path, min_silence: float = 0.25, noise_db: int = -30):
    if not src.exists():
        raise FileNotFoundError(f"No se encontró: {src}")
    proc = subprocess.run(
        ["ffmpeg", "-i", str(src), "-af", f"silencedetect=n={noise_db}dB:d={min_silence}", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    silences = []
    cur_start = None
    for line in proc.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([0-9.]+)", line)
        m2 = re.search(r"silence_end:\s*([0-9.]+)", line)
        if m1:
            cur_start = float(m1.group(1))
        elif m2 and cur_start is not None:
            silences.append((cur_start, float(m2.group(1))))
            cur_start = None
    # Segmentos cortos (0.35s - 2.2s) entre pausas: candidatos ideales a exclamaciones limpias!
    total = probe_dur(src)
    prev_end = 0.0
    hits = []
    for s_start, s_end in silences:
        seg_dur = s_start - prev_end
        if 0.35 <= seg_dur <= 2.4:
            hits.append((prev_end, s_start, seg_dur))
        prev_end = s_end
    if 0.35 <= (total - prev_end) <= 2.4:
        hits.append((prev_end, total, total - prev_end))
    print(f"Se encontraron {len(hits)} segmentos cortos (0.35s-2.4s) en {src.name}:")
    for idx, (a, b, d) in enumerate(hits[:40], 1):
        print(f"  {idx:2d}. {a:7.2f}s -> {b:7.2f}s  ({d:.2f}s)")


def main():
    parser = argparse.ArgumentParser(description="Extractor local de voces de episodios para La casa de perritos de Doozie")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_clip = sub.add_parser("clip", help="Recortar un clip de voz y registrarlo en voces.json")
    p_clip.add_argument("--entrada", required=True, type=Path)
    p_clip.add_argument("--personaje", required=True, choices=VALID_CHARS)
    p_clip.add_argument("--categoria", default="saludo", choices=VALID_CATS)
    p_clip.add_argument("--nombre", required=True)
    p_clip.add_argument("--inicio", required=True)
    p_clip.add_argument("--fin", required=True)

    p_lote = sub.add_parser("lote", help="Recortar varios clips desde un archivo JSON")
    p_lote.add_argument("archivo", type=Path)

    p_det = sub.add_parser("detectar", help="Listar segmentos cortos entre silencios de un episodio")
    p_det.add_argument("--entrada", required=True, type=Path)
    p_det.add_argument("--ruido-db", type=int, default=-30)

    args = parser.parse_args()
    if args.cmd == "clip":
        extract_one(args.entrada, args.personaje, args.categoria, args.nombre, args.inicio, args.fin)
    elif args.cmd == "lote":
        items = json.loads(args.archivo.read_text(encoding="utf-8"))
        for it in items:
            extract_one(Path(it["entrada"]), it["personaje"], it.get("categoria", "saludo"), it["nombre"], str(it["inicio"]), str(it["fin"]))
    elif args.cmd == "detectar":
        detect_segments(args.entrada, noise_db=args.ruido_db)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)
