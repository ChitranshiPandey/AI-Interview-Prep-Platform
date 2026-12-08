import { useState, useRef } from 'react';
import api from '../services/api';

const ResumeUpload = ({ onUploadSuccess, hasExistingResume }) => {
  const [file, setFile] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFileSelect = (selectedFile) => {
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Please upload a PDF file only');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadedFileName(file.name);
      onUploadSuccess(res.data.skills);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const showUploadedState = uploadedFileName || (hasExistingResume && !file);

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          dragActive ? 'border-primary bg-primary/5' : 'border-white/15 hover:border-white/25'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files[0])}
        />

        {file ? (
          <>
            <p className="font-body text-chalk mb-1">{file.name}</p>
            <p className="font-body text-slate text-sm">Ready to upload — click below to confirm</p>
          </>
        ) : showUploadedState ? (
          <>
            <p className="font-body text-signal mb-1">
              ✓ {uploadedFileName || 'Resume uploaded'}
            </p>
            <p className="font-body text-slate text-sm">Click here to replace with a different file</p>
          </>
        ) : (
          <>
            <p className="font-body text-chalk mb-1">Drop your resume here, or click to browse</p>
            <p className="font-body text-slate text-sm">PDF only, up to 5MB</p>
          </>
        )}
      </div>

      {error && <p className="text-alert text-sm font-body mt-3">{error}</p>}

      {file && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="mt-4 w-full gradient-primary text-white font-body font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {uploading ? 'Parsing resume...' : 'Upload & Parse'}
        </button>
      )}
    </div>
  );
};

export default ResumeUpload;