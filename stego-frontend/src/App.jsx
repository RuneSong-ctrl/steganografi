import { useState, useEffect } from "react";

function App() {
  const [activeTab, setActiveTab] = useState("encode");
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [imgDimensions, setImgDimensions] = useState({
    width: 0,
    height: 0,
    totalPixels: 0,
  });
  const [coordinates, setCoordinates] = useState(null);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [usedCapacity, setUsedCapacity] = useState(0);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setResult(null);
      setCoordinates(null);

      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);

      const img = new Image();
      img.onload = () => {
        setImgDimensions({
          width: img.width,
          height: img.height,
          totalPixels: img.width * img.height * 3,
        });
      };
      img.src = objectUrl;
    }
  };

  const handleImageClick = (e) => {
    if (!previewUrl || activeTab === "decode") return;

    const rect = e.target.getBoundingClientRect();
    const displayX = e.clientX - rect.left;
    const displayY = e.clientY - rect.top;

    const scaleX = imgDimensions.width / rect.width;
    const scaleY = imgDimensions.height / rect.height;

    const actualX = Math.round(displayX * scaleX);
    const actualY = Math.round(displayY * scaleY);

    setCoordinates({ actualX, actualY });
  };

  useEffect(() => {
    if (activeTab === "encode" && imgDimensions.totalPixels > 0) {
      const estimatedBytes = message.length + 16 + 6;
      const bitsUsed = estimatedBytes * 8;
      let percentage = (bitsUsed / imgDimensions.totalPixels) * 100;
      if (percentage > 100) percentage = 100;
      setUsedCapacity(percentage);
    } else {
      setUsedCapacity(0);
    }
  }, [message, imgDimensions, activeTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image || !password || (activeTab === "encode" && !message)) {
      alert("Harap isi semua data!");
      return;
    }
    if (activeTab === "encode" && !coordinates) {
      alert("Harap klik pada gambar untuk menentukan titik koordinat!");
      return;
    }

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("image", image);
    formData.append("password", password);

    if (activeTab === "encode") {
      formData.append("message", message);
      formData.append("x", coordinates.actualX);
      formData.append("y", coordinates.actualY);
    }

    const endpoint = activeTab === "encode" ? "/api/encode" : "/api/decode";

    try {
      const res = await fetch(`http://127.0.0.1:5000${endpoint}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setResult({ error: data.error || "Terjadi kesalahan pada server" });
      } else {
        setResult(data);
      }
    } catch (error) {
      setResult({ error: "Gagal terhubung ke server backend" });
    }
    setLoading(false);
  };

  const showOverlay =
    (activeTab === "encode" && usedCapacity > 0) ||
    (activeTab === "decode" && result && result.used_capacity !== undefined);

  const overlayHeight =
    activeTab === "encode" ? usedCapacity : result?.used_capacity || 0;
  const overlayColor =
    activeTab === "encode" ? "bg-blue-500/40" : "bg-green-500/40";
  const overlayBorder =
    activeTab === "encode" ? "border-blue-600" : "border-green-600";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4 font-sans">
      <div className="w-full max-w-4xl bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <h1 className="text-3xl font-extrabold text-center mb-2 text-gray-800 tracking-tight">
          Kripto-Stego LSB
        </h1>
        <p className="text-center text-gray-500 mb-8 text-sm">
          Amankan pesan rahasiamu ke dalam citra digital menggunakan ChaCha20
        </p>

        <div className="flex mb-8 bg-gray-100 p-1 rounded-lg">
          <button
            className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all duration-200 ${
              activeTab === "encode"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => {
              setActiveTab("encode");
              setResult(null);
              setCoordinates(null);
            }}
          >
            Sembunyikan (Encode)
          </button>
          <button
            className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all duration-200 ${
              activeTab === "decode"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => {
              setActiveTab("decode");
              setResult(null);
              setCoordinates(null);
            }}
          >
            Bongkar (Decode)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 flex flex-col justify-between"
          >
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {activeTab === "encode"
                  ? "Pilih Gambar Cover"
                  : "Pilih Gambar Stego"}
              </label>
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center hover:bg-gray-50 transition cursor-pointer group">
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <span className="text-sm text-gray-500 group-hover:text-blue-500 font-medium text-center">
                  {image ? image.name : "Klik atau Drop gambar di sini"}
                </span>
              </div>
            </div>

            {activeTab === "encode" && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Pesan Rahasia
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ketik pesan yang ingin disembunyikan..."
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none"
                  rows="4"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Kata Sandi
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kunci enkripsi"
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={
                loading || !image || (activeTab === "encode" && !coordinates)
              }
              className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 disabled:bg-gray-400 transition-all mt-4"
            >
              {loading
                ? "Memproses Data..."
                : activeTab === "encode" && !coordinates
                  ? "Tentukan Titik Koordinat"
                  : activeTab === "encode"
                    ? "Sembunyikan & Unduh"
                    : "Bongkar Gambar Otomatis"}
            </button>
          </form>

          <div className="flex flex-col">
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex justify-between items-center">
              <span>Pratinjau & Status</span>
              {coordinates && activeTab === "encode" && (
                <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded text-xs font-bold animate-pulse">
                  Target: X:{coordinates.actualX} Y:{coordinates.actualY}
                </span>
              )}
              {result &&
                activeTab === "decode" &&
                result.found_x !== undefined && (
                  <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded text-xs font-bold animate-pulse">
                    📍 Ketemu di: X:{result.found_x} Y:{result.found_y}
                  </span>
                )}
            </label>
            <div className="flex-1 border border-gray-200 rounded-lg bg-gray-50 flex flex-col items-center justify-center p-2 relative overflow-hidden min-h-75">
              {!previewUrl ? (
                <p className="text-gray-400 text-sm text-center">
                  Belum ada gambar yang dipilih
                </p>
              ) : (
                <>
                  {activeTab === "encode" && (
                    <p className="text-xs text-blue-500 mb-2 font-medium bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                      Klik area gambar untuk mengunci titik koordinat
                    </p>
                  )}
                  <div className="relative inline-block max-w-full max-h-full">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      onClick={handleImageClick}
                      draggable="false"
                      className={`max-w-full max-h-87.5 object-contain rounded shadow-sm relative z-10 hover:opacity-95 transition-opacity ${activeTab === "encode" ? "cursor-crosshair" : "cursor-default"}`}
                    />

                    {showOverlay && !result?.error && (
                      <div
                        className={`absolute top-0 left-0 w-full z-20 pointer-events-none mix-blend-multiply ${overlayColor}`}
                        style={{
                          height: `${overlayHeight}%`,
                          transition: "height 0.5s ease-out",
                        }}
                      >
                        <div
                          className={`absolute bottom-0 w-full border-b-2 border-dashed ${overlayBorder}`}
                        ></div>
                      </div>
                    )}

                    {coordinates &&
                      activeTab === "encode" &&
                      imgDimensions.width > 0 && (
                        <div
                          className="absolute z-30 pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
                          style={{
                            left: `${(coordinates.actualX / imgDimensions.width) * 100}%`,
                            top: `${(coordinates.actualY / imgDimensions.height) * 100}%`,
                          }}
                        >
                          <div className="w-8 h-8 border-2 border-red-500/60 rounded-full animate-ping absolute"></div>
                          <div className="w-10 h-10 border border-red-500/40 rounded-full absolute -top-1 -left-1"></div>
                          <div className="w-8 h-[2px] bg-red-500 absolute top-4 -left-0"></div>
                          <div className="h-8 w-[2px] bg-red-500 absolute left-4 -top-0"></div>
                          <div className="w-2 h-2 bg-red-600 rounded-full absolute top-[15px] left-[15px] shadow-[0_0_5px_red]"></div>
                        </div>
                      )}

                    {result &&
                      activeTab === "decode" &&
                      result.found_x !== undefined &&
                      imgDimensions.width > 0 && (
                        <div
                          className="absolute z-30 pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
                          style={{
                            left: `${(result.found_x / imgDimensions.width) * 100}%`,
                            top: `${(result.found_y / imgDimensions.height) * 100}%`,
                          }}
                        >
                          <div className="w-8 h-8 border-2 border-blue-500/60 rounded-full animate-ping absolute"></div>
                          <div className="w-10 h-10 border border-blue-500/40 rounded-full absolute -top-1 -left-1"></div>
                          <div className="w-8 h-[2px] bg-blue-500 absolute top-4 -left-0"></div>
                          <div className="h-8 w-[2px] bg-blue-500 absolute left-4 -top-0"></div>
                          <div className="w-2 h-2 bg-blue-600 rounded-full absolute top-[15px] left-[15px] shadow-[0_0_5px_blue]"></div>
                        </div>
                      )}
                  </div>
                </>
              )}
            </div>

            {previewUrl && (
              <div className="mt-3 text-xs text-gray-500 flex justify-between bg-blue-50 p-2 rounded border border-blue-100">
                <span>
                  Dimensi: {imgDimensions.width} x {imgDimensions.height}
                </span>
                <span className="font-semibold text-blue-700">
                  {activeTab === "encode"
                    ? `Estimasi Area: ${usedCapacity.toFixed(4)}%`
                    : result?.used_capacity
                      ? `Area Dipindai: ${result.used_capacity.toFixed(4)}%`
                      : "Menunggu dekripsi otomatis..."}
                </span>
              </div>
            )}
          </div>
        </div>

        {result && (
          <div className="mt-8 p-6 bg-green-50 rounded-xl border border-green-200 animate-fade-in">
            <h3 className="font-bold text-green-900 mb-4 text-lg border-b border-green-200 pb-2">
              Status Eksekusi
            </h3>

            {result.error && (
              <div className="bg-red-100 text-red-700 p-3 rounded-lg border border-red-200">
                {result.error}
              </div>
            )}

            {activeTab === "encode" && !result.error && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col justify-center items-center">
                  <span className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">
                    Metrik PSNR
                  </span>
                  <span className="text-2xl font-mono text-gray-800">
                    {result.psnr?.toFixed(2)} dB
                  </span>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col justify-center items-center">
                  <span className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">
                    Metrik SSIM
                  </span>
                  <span className="text-2xl font-mono text-gray-800">
                    {result.ssim?.toFixed(4)}
                  </span>
                </div>
                <div className="flex items-center justify-center">
                  <a
                    href={result.image_url}
                    className="w-full text-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                    target="_blank"
                    rel="noreferrer"
                    download
                  >
                    Unduh Hasil
                  </a>
                </div>
              </div>
            )}

            {activeTab === "decode" && !result.error && (
              <div className="space-y-2">
                <span className="text-gray-600 text-sm font-semibold flex flex-col md:flex-row justify-between">
                  <span>Pesan Rahasia Ditemukan:</span>
                </span>
                <div className="w-full bg-white border border-gray-200 p-4 rounded-lg font-mono text-gray-800 whitespace-pre-wrap break-words shadow-inner min-h-20">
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
