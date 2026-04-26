from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
from werkzeug.utils import secure_filename
from stego import encode_lsb, decode_lsb

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

@app.route('/api/encode', methods=['POST'])
def encode():
    if 'image' not in request.files or 'message' not in request.form or 'password' not in request.form:
        return jsonify({"error": "Data tidak lengkap"}), 400

    file = request.files['image']
    message = request.form['message']
    password = request.form['password']

    filename = secure_filename(file.filename)
    input_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    output_filename = "stego_" + filename
    output_path = os.path.join(app.config['UPLOAD_FOLDER'], output_filename)
    
    file.save(input_path)

    try:
        psnr, ssim = encode_lsb(input_path, message, password, output_path)
        return jsonify({
            "message": "Berhasil",
            "psnr": psnr,
            "ssim": ssim,
            "image_url": f"http://127.0.0.1:5000/api/download/{output_filename}"
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/decode', methods=['POST'])
def decode():
    if 'image' not in request.files or 'password' not in request.form:
        return jsonify({"error": "Data tidak lengkap"}), 400

    file = request.files['image']
    password = request.form['password']

    filename = secure_filename(file.filename)
    input_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(input_path)

    try:
        secret_message = decode_lsb(input_path, password)
        return jsonify({"secret_message": secret_message})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/download/<filename>', methods=['GET'])
def download(filename):
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    return send_file(file_path, as_attachment=True)

if __name__ == '__main__':
    app.run(debug=True, port=5000)