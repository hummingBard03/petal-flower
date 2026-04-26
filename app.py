import os
import time
from flask import Flask, render_template, request, url_for, redirect
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = os.path.join('static', 'uploads')
app.config['MAX_CONTENT_LENGTH'] = 200 * 1024 * 1024

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/', methods=['GET'])
def index():
    return render_template('index.html', images=None)

@app.route('/upload', methods=['POST'])
def upload():
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    ts = int(time.time())
    images = []
    for i in range(1, 9):
        f = request.files.get(f'image_{i}')
        if f and f.filename and allowed_file(f.filename):
            ext = f.filename.rsplit('.', 1)[1].lower()
            filename = f'petal{i}_{ts}.{ext}'
            f.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
            images.append(url_for('static', filename=f'uploads/{filename}'))
        else:
            images.append(None)
    return render_template('index.html', images=images)

if __name__ == '__main__':
    app.run(debug=True, port=15000)
