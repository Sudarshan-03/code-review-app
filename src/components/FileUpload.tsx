import { useState, useRef } from 'react';
import './FileUpload.css';

const API_URL = 'http://localhost:3001/api';

interface FileUploadProps {
    onSuccess: (reviewId: number) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onSuccess }) => {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
            setError(null);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!file) {
            setError('Please select a file');
            return;
        }

        setIsUploading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_URL}/upload`, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || data.error || 'Upload failed');
            }

            onSuccess(data.reviewId);
        } catch (err: any) {
            setError(err.message || 'Failed to upload file');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="file-upload-container">
            <div className="card">
                <h2>Upload Code for Review</h2>
                <p className="subtitle">Upload a source code file for AI-powered analysis</p>

                <form onSubmit={handleSubmit} className="upload-form mt-3">
                    <div
                        className={`drop-zone ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            onChange={handleChange}
                            accept=".js,.jsx,.ts,.tsx,.py,.java,.cpp,.c,.cs,.go,.rs,.rb,.php,.swift,.kt,.html,.css"
                            style={{ display: 'none' }}
                        />

                        <div className="drop-zone-content">
                            {file ? (
                                <>
                                    <div className="file-icon">📄</div>
                                    <p className="file-name">{file.name}</p>
                                    <p className="file-size">{(file.size / 1024).toFixed(2)} KB</p>
                                </>
                            ) : (
                                <>
                                    <div className="upload-icon">⬆️</div>
                                    <p className="drop-text">Drag and drop your code file here</p>
                                    <p className="drop-text-or">or</p>
                                    <button type="button" className="btn btn-secondary">
                                        Browse Files
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className="error-message mt-2">
                            ⚠️ {error}
                        </div>
                    )}

                    {file && (
                        <div className="form-actions mt-3">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setFile(null)}
                                disabled={isUploading}
                            >
                                Clear
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={isUploading}
                            >
                                {isUploading ? 'Analyzing...' : 'Analyze Code'}
                            </button>
                        </div>
                    )}
                </form>

                <div className="supported-formats mt-3">
                    <p className="text-muted">Supported: JavaScript, TypeScript, Python, Java, C++, C#, Go, Rust, and more</p>
                </div>
            </div>
        </div>
    );
};

export default FileUpload;
