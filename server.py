"""
Аудіо → Текст транскрибатор (OpenAI).

Самодостатній сервіс: віддає веб-інтерфейс і виконує транскрибацію.
Запуск:  python3 server.py        (відкрий http://localhost:8000)
"""

import json
import math
import os
import re
import subprocess
import tempfile

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, StreamingResponse
from openai import OpenAI

# --- ffmpeg через imageio-ffmpeg (системний ffmpeg не потрібен) ---
try:
    import imageio_ffmpeg

    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
    HAS_AUDIO = True
except Exception:
    FFMPEG = None
    HAS_AUDIO = False

app = FastAPI(title="Audio Transcriber")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# OpenAI приймає файли до 25 МБ. Тримаємось нижче з запасом.
MAX_CHUNK_BYTES = 24 * 1024 * 1024


def _ffmpeg_duration(path: str):
    """Тривалість аудіо в секундах (парситься зі stderr ffmpeg, без ffprobe)."""
    proc = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    m = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", proc.stderr)
    if not m:
        return None
    h, mn, s = m.groups()
    return int(h) * 3600 + int(mn) * 60 + float(s)


def split_audio(content: bytes, filename: str):
    """Повертає список (bytes, ext) для кожного шматка (<25 МБ для OpenAI)."""
    ext = os.path.splitext(filename)[1].lstrip(".") or "m4a"
    if len(content) <= MAX_CHUNK_BYTES or not HAS_AUDIO:
        return [(content, ext)]

    with tempfile.NamedTemporaryFile(suffix=f".{ext}", delete=False) as tmp:
        tmp.write(content)
        src = tmp.name

    try:
        duration = _ffmpeg_duration(src)
        if not duration:
            return [(content, ext)]

        n_chunks = math.ceil(len(content) / MAX_CHUNK_BYTES)
        chunk_sec = duration / n_chunks

        parts = []
        for i in range(n_chunks):
            start = i * chunk_sec
            out = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False).name
            # перекодування в mp3 mono 128k — стискає, гарантовано влазить у ліміт
            subprocess.run(
                [FFMPEG, "-y", "-ss", str(start), "-t", str(chunk_sec),
                 "-i", src, "-ac", "1", "-b:a", "128k", out],
                capture_output=True,
            )
            with open(out, "rb") as f:
                parts.append((f.read(), "mp3"))
            os.unlink(out)
        return parts
    finally:
        os.unlink(src)


def transcribe_chunk(client, data: bytes, ext: str, model: str, language: str) -> str:
    with tempfile.NamedTemporaryFile(suffix=f".{ext}", delete=False) as tmp:
        tmp.write(data)
        path = tmp.name
    try:
        with open(path, "rb") as f:
            kwargs = {"model": model, "file": f, "response_format": "text"}
            if language:
                kwargs["language"] = language
            result = client.audio.transcriptions.create(**kwargs)
        return result if isinstance(result, str) else getattr(result, "text", str(result))
    finally:
        os.unlink(path)


@app.post("/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    api_key: str = Form(...),
    model: str = Form(default="gpt-4o-transcribe"),
    language: str = Form(default=""),
):
    content = await file.read()
    filename = file.filename or "audio.m4a"
    client = OpenAI(api_key=api_key)

    def emit(obj):
        return json.dumps(obj, ensure_ascii=False) + "\n"

    def generate():
        try:
            yield emit({"stage": "Підготовка аудіо...", "progress": 0.02})
            chunks = split_audio(content, filename)
            total = len(chunks)
            if total > 1:
                yield emit({"stage": f"Файл великий — розбито на {total} частин", "progress": 0.05})

            texts = []
            for i, (data, ext) in enumerate(chunks):
                yield emit({
                    "stage": f"Транскрибація частини {i + 1}/{total}...",
                    "progress": 0.05 + 0.9 * (i / total),
                })
                texts.append(transcribe_chunk(client, data, ext, model, language))

            full = "\n\n".join(t.strip() for t in texts if t.strip())
            yield emit({"done": True, "text": full, "progress": 1.0})
        except Exception as e:
            yield emit({"error": str(e)})

    return StreamingResponse(generate(), media_type="application/x-ndjson")


@app.get("/health")
def health():
    return {"status": "ok", "audio_split": HAS_AUDIO}


@app.get("/", response_class=HTMLResponse)
def index():
    return HTML_PAGE


if __name__ == "__main__":
    import argparse
    import uvicorn

    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--host", default="0.0.0.0")
    args = parser.parse_args()
    uvicorn.run("server:app", host=args.host, port=args.port, reload=False)


HTML_PAGE = """<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Транскрибатор аудіо</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh;
    background: #0a0a0f; color: #e5e5e5;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    display: flex; align-items: flex-start; justify-content: center; padding: 40px 16px;
  }
  .card {
    width: 100%; max-width: 640px;
    background: #111119; border: 1px solid #1f1f2e; border-radius: 20px;
    padding: 32px;
  }
  h1 { font-size: 20px; margin: 0 0 24px; font-weight: 700; letter-spacing: .5px; }
  label { display: block; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;
          color: #8a8aa0; margin: 18px 0 8px; }
  input[type=text], input[type=password], select {
    width: 100%; padding: 14px 16px; font-size: 15px; font-family: inherit;
    background: #16161f; color: #e5e5e5;
    border: 1px solid #262636; border-radius: 12px; outline: none;
  }
  input:focus, select:focus { border-color: #6366f1; }
  .drop {
    border: 2px dashed #2a2a3c; border-radius: 12px; padding: 28px;
    text-align: center; color: #8a8aa0; cursor: pointer; transition: .15s;
  }
  .drop:hover, .drop.over { border-color: #6366f1; color: #c5c5d5; }
  .file-row { display: flex; align-items: center; justify-content: space-between;
              background: #16161f; border: 1px solid #262636; border-radius: 12px; padding: 14px 16px; }
  .file-row .x { color: #f87171; cursor: pointer; background: none; border: none; font-size: 18px; }
  button.go {
    width: 100%; margin-top: 24px; padding: 16px; font-size: 16px; font-weight: 700;
    font-family: inherit; color: #fff; background: #6366f1; border: none; border-radius: 12px; cursor: pointer;
  }
  button.go:disabled { opacity: .5; cursor: not-allowed; }
  .bar-wrap { margin-top: 22px; }
  .bar-bg { height: 8px; background: #16161f; border-radius: 99px; overflow: hidden; }
  .bar-fill { height: 100%; width: 0; background: linear-gradient(90deg,#6366f1,#a855f7); transition: width .25s; }
  .stage { display: flex; justify-content: space-between; font-size: 13px; color: #9a9ab0; margin-top: 8px; }
  .error { margin-top: 18px; padding: 14px 16px; border-radius: 12px;
           background: #2a1416; border: 1px solid #4d1f22; color: #f87171; font-size: 14px; }
  .result { margin-top: 24px; }
  textarea {
    width: 100%; min-height: 240px; padding: 16px; font-family: inherit; font-size: 14px;
    background: #16161f; color: #d5d5e0; border: 1px solid #262636; border-radius: 12px; resize: vertical; line-height: 1.6;
  }
  .actions { display: flex; gap: 10px; margin-top: 12px; }
  .actions button {
    flex: 1; padding: 12px; font-family: inherit; font-size: 14px; font-weight: 600;
    background: #16161f; color: #c5c5d5; border: 1px solid #262636; border-radius: 10px; cursor: pointer;
  }
  .actions button:hover { border-color: #6366f1; }
  .hint { font-size: 12px; color: #6a6a80; margin-top: 6px; }
  .hidden { display: none; }
</style>
</head>
<body>
<div class="card">
  <h1>🎙 Транскрибатор аудіо → текст</h1>

  <label>Аудіофайл</label>
  <div id="drop" class="drop">Натисни або перетягни файл (m4a, mp3, wav, ...)</div>
  <div id="fileRow" class="file-row hidden">
    <span id="fileName"></span>
    <button class="x" id="clearFile">✕</button>
  </div>
  <input type="file" id="fileInput" accept="audio/*" class="hidden">

  <label>OpenAI API Key</label>
  <input type="password" id="apiKey" placeholder="sk-...">

  <label>Модель транскрибації</label>
  <select id="model">
    <option value="gpt-4o-transcribe">gpt-4o-transcribe — найкраща якість</option>
    <option value="gpt-4o-mini-transcribe">gpt-4o-mini-transcribe — швидше / дешевше</option>
    <option value="whisper-1">whisper-1 — класична</option>
  </select>

  <label>Мова (опціонально)</label>
  <input type="text" id="language" placeholder="напр. uk, en — або залиш порожнім для автовизначення">

  <button class="go" id="goBtn">Розпочати транскрибацію</button>

  <div id="barWrap" class="bar-wrap hidden">
    <div class="bar-bg"><div id="barFill" class="bar-fill"></div></div>
    <div class="stage"><span id="stageText">...</span><span id="pct">0%</span></div>
  </div>

  <div id="error" class="error hidden"></div>

  <div id="result" class="result hidden">
    <label>Результат</label>
    <textarea id="resultText"></textarea>
    <div class="actions">
      <button id="copyBtn">📋 Копіювати</button>
      <button id="txtBtn">⬇ .txt</button>
      <button id="mdBtn">⬇ .md</button>
    </div>
  </div>
</div>

<script>
let selectedFile = null;
const $ = (id) => document.getElementById(id);

const drop = $('drop'), fileInput = $('fileInput');
drop.onclick = () => fileInput.click();
drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
drop.ondragleave = () => drop.classList.remove('over');
drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); };
fileInput.onchange = () => { if (fileInput.files[0]) setFile(fileInput.files[0]); };
$('clearFile').onclick = () => setFile(null);

function setFile(f) {
  selectedFile = f;
  if (f) {
    $('fileName').textContent = f.name + '  (' + (f.size/1024/1024).toFixed(1) + ' МБ)';
    $('fileRow').classList.remove('hidden');
    drop.classList.add('hidden');
  } else {
    $('fileRow').classList.add('hidden');
    drop.classList.remove('hidden');
    fileInput.value = '';
  }
}

function showError(msg) { const e = $('error'); e.textContent = msg; e.classList.remove('hidden'); }
function clearError() { $('error').classList.add('hidden'); }
function setProgress(p, stage) {
  $('barWrap').classList.remove('hidden');
  $('barFill').style.width = Math.round(p*100) + '%';
  $('pct').textContent = Math.round(p*100) + '%';
  if (stage) $('stageText').textContent = stage;
}

$('goBtn').onclick = async () => {
  clearError();
  if (!selectedFile) return showError('Обери аудіофайл');
  if (!$('apiKey').value.trim()) return showError('Встав OpenAI API ключ');

  $('goBtn').disabled = true;
  $('result').classList.add('hidden');
  setProgress(0.01, 'Завантаження файлу...');

  const form = new FormData();
  form.append('file', selectedFile);
  form.append('api_key', $('apiKey').value.trim());
  form.append('model', $('model').value);
  form.append('language', $('language').value.trim());

  try {
    const res = await fetch('/transcribe', { method: 'POST', body: form });
    if (!res.ok) throw new Error('Сервер повернув ' + res.status);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let nl;
      while ((nl = buffer.indexOf('\\n')) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line) continue;
        const msg = JSON.parse(line);
        if (msg.error) throw new Error(msg.error);
        if (msg.stage || msg.progress != null) setProgress(msg.progress ?? 0, msg.stage);
        if (msg.done) {
          setProgress(1, 'Готово');
          $('resultText').value = msg.text || '';
          $('result').classList.remove('hidden');
        }
      }
    }
  } catch (e) {
    showError(e.message || 'Помилка');
  } finally {
    $('goBtn').disabled = false;
  }
};

$('copyBtn').onclick = () => { navigator.clipboard.writeText($('resultText').value); $('copyBtn').textContent = '✓ Скопійовано'; setTimeout(()=>$('copyBtn').textContent='📋 Копіювати',1500); };

function download(ext, content) {
  const base = (selectedFile?.name || 'transcript').replace(/\\.[^.]+$/, '');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = base + '.' + ext;
  a.click();
  URL.revokeObjectURL(a.href);
}
$('txtBtn').onclick = () => download('txt', $('resultText').value);
$('mdBtn').onclick = () => {
  const base = (selectedFile?.name || 'transcript').replace(/\\.[^.]+$/, '');
  download('md', '# ' + base + '\\n\\n' + $('resultText').value);
};
</script>
</body>
</html>"""
