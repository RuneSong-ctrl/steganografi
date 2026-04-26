/* eslint-disable no-unused-vars */
import { useState } from "react";

function App() {
  const [activeTab, setActiveTab] = useState("encode");
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image || !password || (activeTab === "encode" && !message)) {
      alert("Harap isi semua data!");
      return;
    }

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("image", image);
    formData.append("password", password);
    if (activeTab === "encode") {
      formData.append("message", message);
    }

    const endpoint = activeTab === "encode" ? "/api/encode" : "/api/decode";

    try {
      const res = await fetch(`http://127.0.0.1:5000${endpoint}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      alert("Terjadi kesalahan saat menghubungi server");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Steganografi ChaCha20 & LSB
        </h1>

        <div className="flex mb-6 border-b">
          <button
            className={`flex-1 pb-2 font-semibold ${activeTab === "encode" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-400"}`}
            onClick={() => {
              setActiveTab("encode");
              setResult(null);
            }}
          >
            Sembunyikan (Encode)
          </button>
          <button
            className={`flex-1 pb-2 font-semibold ${activeTab === "decode" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-400"}`}
            onClick={() => {
              setActiveTab("decode");
              setResult(null);
            }}
          >
            Bongkar (Decode)
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Upload Gambar
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full border p-2 rounded"
            />
          </div>

          {activeTab === "encode" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pesan Rahasia
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border p-2 rounded"
                rows="3"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password / Kunci
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border p-2 rounded"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-700 disabled:bg-blue-300 transition"
          >
            {loading
              ? "Memproses..."
              : activeTab === "encode"
                ? "Sembunyikan Pesan"
                : "Bongkar Pesan"}
          </button>
        </form>

        {result && (
          <div className="mt-6 p-4 bg-gray-50 rounded border">
            <h3 className="font-semibold mb-2 text-gray-800">Hasil:</h3>

            {result.error && (
              <p className="text-red-500 text-sm">{result.error}</p>
            )}

            {activeTab === "encode" && !result.error && (
              <div className="text-sm space-y-2">
                <p>
                  ✅{" "}
                  <span className="font-medium">
                    Pesan berhasil disembunyikan!
                  </span>
                </p>
                <p>
                  PSNR:{" "}
                  <span className="font-mono bg-white px-1 border rounded">
                    {result.psnr.toFixed(2)} dB
                  </span>
                </p>
                <p>
                  SSIM:{" "}
                  <span className="font-mono bg-white px-1 border rounded">
                    {result.ssim.toFixed(4)}
                  </span>
                </p>
                <a
                  href={result.image_url}
                  className="inline-block mt-2 text-blue-600 hover:underline font-medium"
                  target="_blank"
                  rel="noreferrer"
                  download
                >
                  📥 Download Gambar Steganografi
                </a>
              </div>
            )}

            {activeTab === "decode" && !result.error && (
              <div className="text-sm">
                <p className="mb-1 text-gray-600">Pesan Rahasia:</p>
                <div className="p-3 bg-white border rounded font-mono wrap-break-word">
                  {result.secret_message}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
