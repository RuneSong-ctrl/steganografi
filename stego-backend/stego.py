import cv2
import numpy as np
import hashlib
import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms
from skimage.metrics import peak_signal_noise_ratio, structural_similarity

def generate_key(password):
    return hashlib.sha256(password.encode()).digest()

def encrypt_message(message, key):
    nonce = os.urandom(16)
    cipher = Cipher(algorithms.ChaCha20(key, nonce), mode=None)
    encryptor = cipher.encryptor()
    ciphertext = encryptor.update(message.encode()) + encryptor.finalize()
    return nonce + ciphertext

def decrypt_message(encrypted_data, key):
    nonce = encrypted_data[:16]
    ciphertext = encrypted_data[16:]
    cipher = Cipher(algorithms.ChaCha20(key, nonce), mode=None)
    decryptor = cipher.decryptor()
    return (decryptor.update(ciphertext) + decryptor.finalize()).decode('utf-8', errors='ignore')

def encode_lsb(image_path, message, password, output_path):
    key = generate_key(password)
    encrypted_data = encrypt_message(message, key)
    encrypted_data += b'===='
    
    binary_data = ''.join(format(byte, '08b') for byte in encrypted_data)
    
    img = cv2.imread(image_path)
    flat_img = img.flatten()
    
    if len(binary_data) > len(flat_img):
        raise Exception("Kapasitas gambar tidak cukup")
        
    for i in range(len(binary_data)):
        flat_img[i] = (flat_img[i] & 254) | int(binary_data[i])
        
    stego_img = flat_img.reshape(img.shape)
    cv2.imwrite(output_path, stego_img)
    
    psnr_val = peak_signal_noise_ratio(img, stego_img)
    ssim_val = structural_similarity(img, stego_img, channel_axis=2)
    
    return psnr_val, ssim_val

def decode_lsb(image_path, password):
    img = cv2.imread(image_path)
    flat_img = img.flatten()
    
    binary_data = [str(bit & 1) for bit in flat_img]
    binary_string = "".join(binary_data)
    
    bytes_list = [int(binary_string[i:i+8], 2) for i in range(0, len(binary_string), 8)]
    extracted_bytes = bytes(bytes_list)
    
    delimiter_index = extracted_bytes.find(b'====')
    if delimiter_index == -1:
        raise Exception("Pesan tidak ditemukan")
        
    encrypted_message = extracted_bytes[:delimiter_index]
    key = generate_key(password)
    
    return decrypt_message(encrypted_message, key)