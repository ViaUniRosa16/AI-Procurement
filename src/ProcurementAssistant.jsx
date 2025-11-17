import { useState } from "react";
import { Upload, Moon, Sun, User, CheckCircle, XCircle } from "lucide-react";

export default function LexProcureDashboard() {
  const [dark, setDark] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [docType, setDocType] = useState("");
  const [typeError, setTypeError] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setUploadedFile(file);
  };

  const handleAnalyze = async () => {
    if (!uploadedFile) return;

    if (!docType) {
      setTypeError(true);
      return;
    }

    setLoading(true);
    setAnalysis(null);

    const formData = new FormData();
    formData.append("file", uploadedFile);
    formData.append("type", docType);

    const res = await fetch("http://localhost:5000/api/analyze", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    setAnalysis(data.analysis ?? null);
    setLoading(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) setUploadedFile(file);
  };

  /* === AUTO KEYS dari hasil AI === */
  const dynamicKeys = analysis
    ? Object.keys(analysis).filter((k) => k !== "summary")
    : [];

  const total = dynamicKeys.length;
  const benar = analysis
    ? dynamicKeys.filter((key) => analysis[key]?.status === true).length
    : 0;

  return (
    <div
      className={`${
        dark ? "bg-gray-900 text-gray-100" : "bg-white text-gray-800"
      } min-h-screen flex`}
    >
      {/* Sidebar */}
      <aside
        className={`${
          dark ? "bg-gray-800" : "bg-gray-100"
        } w-64 p-6 flex flex-col items-center justify-start gap-6`}
      >
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
            L
          </div>
          <span className="text-xl font-bold text-indigo-600">LexProcure</span>
        </div>

        <div className="w-full">
          <select
            value={docType}
            onChange={(e) => {
              setDocType(e.target.value);
              setTypeError(false);
            }}
            className={`w-full p-2 rounded-md border ${
              dark
                ? "bg-gray-700 border-gray-600 text-gray-100"
                : "bg-white border-gray-300 text-gray-700"
            }`}
          >
            <option value="">Pilih Tipe Dokumen</option>
            <option value="memo">Memo Pengadaan</option>
            <option value="proposal">Proposal Pengadaan</option>
          </select>
        </div>

        <div
          onClick={() => document.getElementById("fileInput").click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`w-full border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-all ${
            isDragging
              ? dark
                ? "border-indigo-400 bg-gray-700"
                : "border-indigo-500 bg-indigo-50"
              : dark
              ? "border-gray-600 bg-gray-700 hover:bg-gray-600"
              : "border-gray-300 bg-gray-50 hover:bg-gray-100"
          }`}
        >
          <Upload
            className={`mx-auto mb-2 ${
              dark ? "text-indigo-400" : "text-indigo-500"
            }`}
          />

          <div className="text-sm font-medium w-full">
            {uploadedFile ? (
              <div
                className={`${
                  dark ? "text-indigo-300" : "text-indigo-600"
                } font-semibold max-w-full truncate`}
                title={uploadedFile.name}
              >
                {uploadedFile.name}
              </div>
            ) : (
              <p>Upload Dokumen Disini</p>
            )}
          </div>

          <input
            id="fileInput"
            type="file"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {uploadedFile && (
          <button
            onClick={handleAnalyze}
            disabled={loading || !uploadedFile || !docType}
            className={`w-full mt-3 py-2 rounded-md transition text-white ${
              loading || !uploadedFile || !docType
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {loading ? "Memeriksa..." : "Cek Dokumen"}
          </button>
        )}
      </aside>

      {/* Main */}
      <main className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Hasil Pemeriksaan Dokumen</h2>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDark(!dark)}
              className={`p-2 rounded-md ${
                dark ? "bg-gray-700" : "bg-gray-100"
              }`}
            >
              {dark ? (
                <Sun size={18} className="text-yellow-400" />
              ) : (
                <Moon size={18} className="text-gray-600" />
              )}
            </button>
            <div
              className={`w-9 h-9 rounded-full ${
                dark ? "bg-gray-700" : "bg-gray-200"
              } flex items-center justify-center`}
            >
              <User
                size={20}
                className={dark ? "text-gray-300" : "text-gray-600"}
              />
            </div>
          </div>
        </div>

        {/* Kelengkapan Dokumen */}
        <div
          className={`${
            dark ? "bg-gray-800" : "bg-white"
          } p-6 rounded-xl shadow-md flex flex-col md:flex-row md:items-center md:justify-between mb-8`}
        >
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-indigo-600 flex items-center justify-center text-3xl font-bold text-white shadow-inner">
              {benar}/{total}
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">
                Kelengkapan Dokumen
              </h3>

              <ul className="text-sm space-y-1">
                {dynamicKeys.map((key) => (
                  <li className="flex items-center gap-2" key={key}>
                    {analysis[key]?.status ? (
                      <CheckCircle className="text-green-500" size={16} />
                    ) : (
                      <XCircle className="text-red-500" size={16} />
                    )}
                    {key.replace(/_/g, " ")}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Detail */}
        {analysis && (
          <div
            className={`${
              dark ? "bg-gray-800" : "bg-gray-50"
            } p-4 rounded-lg shadow mb-6`}
          >
            <h3 className="font-semibold text-lg mb-3">
              Detail Elemen Dokumen
            </h3>
            <ul className="text-sm space-y-3">
              {dynamicKeys.map((key) => (
                <li key={key}>
                  <p className="font-medium flex gap-2 items-center">
                    {analysis[key]?.status ? (
                      <CheckCircle className="text-green-500" size={16} />
                    ) : (
                      <XCircle className="text-red-500" size={16} />
                    )}
                    {key.replace(/_/g, " ")}
                  </p>
                  <p className="text-xs ml-6 text-gray-600">
                    {analysis[key]?.desc || "- Tidak ada deskripsi -"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Summary */}
        <div className="space-y-4">
          {loading && (
            <div className="flex justify-center items-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-600"></div>
            </div>
          )}

          {!loading && analysis && (
            <div
              className={`${
                dark
                  ? "bg-indigo-900 text-gray-100"
                  : "bg-blue-100 text-gray-800"
              } p-4 rounded-lg`}
            >
              <h4 className="font-semibold mb-2">
                Hasil Analisis AI (RAG)
              </h4>
              <p className="text-sm whitespace-pre-line">
                {analysis.summary}
              </p>
            </div>
          )}

          {!loading && !analysis && (
            <p className="text-gray-500 text-sm">
              Upload dokumen dan klik <b>Cek Dokumen</b> untuk melihat hasil.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
