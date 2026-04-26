import cv2
import numpy as np
import math
from Crypto.Cipher import ChaCha20
from Crypto.Hash import SHA256
from skimage.metrics import structural_similarity as ssim

START_DELIMITER = '101010101111111100000000'
END_DELIMITER = '111111111111111111111110'

def get_key(password):
    hash_obj = SHA256.new(data=password.encode('utf-8'))
    return hash_obj.digest()

def encrypt_message(message, password):
    key = get_key(password)
    cipher = ChaCha20.new(key=key)
    ciphertext = cipher.encrypt(message.encode('utf-8'))
    return cipher.nonce + ciphertext

def decrypt_message(encrypted_data, password):
    key = get_key(password)
    nonce = encrypted_data[:8]
    ciphertext = encrypted_data[8:]
    cipher = ChaCha20.new(key=key, nonce=nonce)
    plaintext = cipher.decrypt(ciphertext)
    return plaintext.decode('utf-8')

def text_to_bin(data):
    return ''.join(format(byte, '08b') for byte in data)

def bin_to_text(binary_data):
    bytes_data = [int(binary_data[i:i+8], 2) for i in range(0, len(binary_data), 8)]
    return bytes(bytes_data)

def calculate_psnr(img1, img2):
    mse = np.mean((img1 - img2) ** 2)
    if mse == 0:
        return 100
    max_pixel = 255.0
    return 20 * math.log10(max_pixel / math.sqrt(mse))

def encode_image(input_path, output_path, message, password, x, y):
    img = cv2.imread(input_path)
    if img is None:
        raise ValueError("Format gambar tidak valid")

    original_img = img.copy()
    tinggi, lebar, _ = img.shape

    encrypted_data = encrypt_message(message, password)
    binary_message = START_DELIMITER + text_to_bin(encrypted_data) + END_DELIMITER

    flat_img = img.flatten()
    start_index = (y * lebar * 3) + (x * 3)

    if start_index + len(binary_message) > len(flat_img):
        raise ValueError("Kapasitas gambar tidak cukup dari titik koordinat ini")

    for i in range(len(binary_message)):
        flat_img[start_index + i] = (flat_img[start_index + i] & 254) | int(binary_message[i])

    stego_img = flat_img.reshape((tinggi, lebar, 3))
    cv2.imwrite(output_path, stego_img)

    psnr_val = calculate_psnr(original_img, stego_img)
    
    img_gray = cv2.cvtColor(original_img, cv2.COLOR_BGR2GRAY)
    stego_gray = cv2.cvtColor(stego_img, cv2.COLOR_BGR2GRAY)
    ssim_val, _ = ssim(img_gray, stego_gray, full=True)

    used_cap = (len(binary_message) / len(flat_img)) * 100

    return psnr_val, ssim_val, used_cap

def decode_image(input_path, password):
    img = cv2.imread(input_path)
    if img is None:
        raise ValueError("Format gambar tidak valid")

    tinggi, lebar, _ = img.shape
    flat_img = img.flatten()

    binary_data = ''.join(map(str, flat_img & 1))

    start_idx = binary_data.find(START_DELIMITER)
    if start_idx == -1:
        raise ValueError("Pesan rahasia tidak ditemukan pada gambar ini!")

    end_idx = binary_data.find(END_DELIMITER, start_idx + len(START_DELIMITER))
    if end_idx == -1:
        raise ValueError("Data rusak, penanda akhir tidak ditemukan!")

    secret_bits = binary_data[start_idx + len(START_DELIMITER):end_idx]

    try:
        encrypted_bytes = bin_to_text(secret_bits)
        decrypted_message = decrypt_message(encrypted_bytes, password)
        
        pixel_index = start_idx // 3
        found_y = pixel_index // lebar
        found_x = pixel_index % lebar

        used_cap = (end_idx + len(END_DELIMITER)) / len(flat_img) * 100
        return decrypted_message, used_cap, found_x, found_y
    except Exception:
        raise ValueError("Gagal mendekripsi. Kata sandi salah atau data korup.")