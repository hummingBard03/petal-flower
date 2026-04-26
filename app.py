import os
import time
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
from flask import Flask, render_template, request, url_for, jsonify
from werkzeug.utils import secure_filename
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = os.path.join('static', 'uploads')
app.config['MAX_CONTENT_LENGTH'] = 200 * 1024 * 1024

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif'}

PROMPT_TEMPLATE = (
    "A cosmos flower with 8 glass petals arranged evenly like a clock, "
    "each petal is a smooth convex mirror lens containing a completely different world:\n"
    "{petal_descriptions}\n"
    "Each petal is a separate distinct scene with no overlap. "
    "Smooth convex glass surface, mirror-like reflections, sparkling light on petal edges. "
    "Small green leaves scattered around. {center_description} Dark bokeh background. "
    "--chaos 8 --ar 3:4 --stylize 400 --hd"
)

CLOCK_POSITIONS = [
    "petal 1 (top, 12 o'clock)",
    "petal 2 (1:30)",
    "petal 3 (3 o'clock)",
    "petal 4 (4:30)",
    "petal 5 (6 o'clock)",
    "petal 6 (7:30)",
    "petal 7 (9 o'clock)",
    "petal 8 (10:30)",
]

_anthropic_client = None

def get_client():
    global _anthropic_client
    if _anthropic_client is None:
        from anthropic import Anthropic
        _anthropic_client = Anthropic()
    return _anthropic_client


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def cleanup_old_uploads(folder, max_age_seconds=3600):
    now = time.time()
    for fname in os.listdir(folder):
        fpath = os.path.join(folder, fname)
        if os.path.isfile(fpath) and now - os.path.getmtime(fpath) > max_age_seconds:
            os.remove(fpath)


def describe_image(index, image_path):
    with open(image_path, 'rb') as f:
        data = base64.standard_b64encode(f.read()).decode('utf-8')

    ext = image_path.rsplit('.', 1)[1].lower()
    media_type_map = {
        'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
        'png': 'image/png', 'gif': 'image/gif',
        'webp': 'image/webp', 'avif': 'image/avif',
    }
    media_type = media_type_map.get(ext, 'image/jpeg')

    response = get_client().messages.create(
        model='claude-haiku-4-5',
        max_tokens=120,
        messages=[{
            'role': 'user',
            'content': [
                {'type': 'image', 'source': {'type': 'base64', 'media_type': media_type, 'data': data}},
                {'type': 'text', 'text': (
                    'Describe this photo in 10-15 words as a vivid Midjourney scene description. '
                    'Focus on subject, lighting, mood, and atmosphere. No punctuation at end.'
                )},
            ],
        }],
    )
    return index, response.content[0].text.strip()


@app.route('/', methods=['GET'])
def index():
    return render_template('index.html', images=None)


@app.route('/upload', methods=['POST'])
def upload():
    folder = app.config['UPLOAD_FOLDER']
    os.makedirs(folder, exist_ok=True)
    cleanup_old_uploads(folder)
    ts = int(time.time())
    images = []
    for i in range(1, 10):
        f = request.files.get(f'image_{i}')
        if f and f.filename and allowed_file(f.filename):
            ext = f.filename.rsplit('.', 1)[1].lower()
            filename = f'petal{i}_{ts}.{ext}'
            f.save(os.path.join(folder, filename))
            images.append(url_for('static', filename=f'uploads/{filename}'))
        else:
            images.append(None)
    return render_template('index.html', images=images)


@app.route('/generate-prompt', methods=['POST'])
def generate_prompt():
    data = request.get_json()
    image_urls = data.get('images', [])

    upload_dir = os.path.realpath(app.config['UPLOAD_FOLDER'])
    tasks = []
    for i, url in enumerate(image_urls[:9]):
        if url:
            rel = url.lstrip('/')
            path = os.path.realpath(os.path.join(app.root_path, rel))
            if path.startswith(upload_dir + os.sep) and os.path.exists(path):
                tasks.append((i, path))

    descriptions = [None] * 9

    with ThreadPoolExecutor(max_workers=9) as executor:
        futures = {executor.submit(describe_image, i, path): i for i, path in tasks}
        for future in as_completed(futures):
            try:
                idx, desc = future.result()
                descriptions[idx] = desc
            except Exception as e:
                app.logger.warning('describe_image failed: %s', e)

    petal_lines = []
    for i in range(8):
        desc = descriptions[i] or f'beautiful abstract scene {i+1}'
        petal_lines.append(f'{CLOCK_POSITIONS[i]} {desc},')

    center_desc = descriptions[8] or 'yellow textured flower center.'
    if descriptions[8]:
        center_desc = f'{center_desc} as the flower center.'

    prompt = PROMPT_TEMPLATE.format(
        petal_descriptions='\n'.join(petal_lines),
        center_description=center_desc,
    )

    return jsonify({'prompt': prompt})


if __name__ == '__main__':
    app.run(debug=True, port=15000)
