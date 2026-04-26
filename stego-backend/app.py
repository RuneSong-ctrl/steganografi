import os
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
from stego import encode_image, decode_image

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

@app.route('/api/encode', methods=['POST'])
def encode():
    if 'image' not in request.files:
        return jsonify({'error': 'Gambar tidak ditemukan'}), 400
        
    file = request.files['image']
    password = request.form.get('password')
    message = request.form.get('message')
    x = int(request.form.get('x', 0))
    y = int(request.form.get('y', 0))
    
    if not all([file, password, message]):
        return jsonify({'error': 'Data tidak lengkap'}), 400

    filename = secure_filename(file.filename)
    input_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(input_path)

    output_filename = f"stego_{filename.split('.')[0]}.png"
    output_path = os.path.join(app.config['UPLOAD_FOLDER'], output_filename)

    try:
        psnr_val, ssim_val, used_cap = encode_image(input_path, output_path, message, password, x, y)
        return jsonify({
            'message': 'Success',
            'psnr': float(psnr_val),
            'ssim': float(ssim_val),
            'used_capacity': float(used_cap),
            'image_url': f"http://127.0.0.1:5000/api/download/{output_filename}"
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/decode', methods=['POST'])
def decode():
    if 'image' not in request.files:
        return jsonify({'error': 'Gambar tidak ditemukan'}), 400
        
    file = request.files['image']
    password = request.form.get('password')

    if not all([file, password]):
        return jsonify({'error': 'Data tidak lengkap'}), 400

    filename = secure_filename(file.filename)
    input_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(input_path)

    try:
        decrypted_message, used_cap, found_x, found_y = decode_image(input_path, password)
        return jsonify({
            'secret_message': decrypted_message,
            'used_capacity': float(used_cap),
            'found_x': int(found_x),
            'found_y': int(found_y)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/download/<filename>', methods=['GET'])
def download(filename):
    path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    return send_file(path, as_attachment=True)

if __name__ == '__main__':
    app.run(debug=True, port=5000)