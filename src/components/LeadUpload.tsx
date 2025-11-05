import { useState, useRef } from 'react';
import { Upload, FileText, Cloud, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { leadService } from '../api/leadService';
import type { LeadUploadResponse, LeadUploadFromS3Request } from '../types/campaign';

interface LeadUploadProps {
  clientId: string;
  agencyId: string;
  onUploadComplete?: (response: LeadUploadResponse) => void;
  onError?: (error: string) => void;
}

type UploadMode = 'csv' | 's3';

const LeadUpload = ({ clientId, agencyId, onUploadComplete, onError }: LeadUploadProps) => {
  const [uploadMode, setUploadMode] = useState<UploadMode>('csv');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<LeadUploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [s3Config, setS3Config] = useState<LeadUploadFromS3Request>({
    bucket: '',
    key: '',
    clientId,
    agencyId,
    skipHeader: true,
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const isValidCSV = 
        file.name.toLowerCase().endsWith('.csv') ||
        file.type === 'text/csv' ||
        file.type === 'application/vnd.ms-excel' ||
        file.type === 'text/plain' ||
        file.type === '';
      
      if (isValidCSV) {
        setSelectedFile(file);
        setError(null);
      } else {
        setError('Please select a CSV file');
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  const handleFileDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      const isValidCSV = 
        file.name.toLowerCase().endsWith('.csv') ||
        file.type === 'text/csv' ||
        file.type === 'application/vnd.ms-excel' ||
        file.type === 'text/plain' ||
        file.type === '';
      
      if (isValidCSV) {
        setSelectedFile(file);
        setError(null);
      } else {
        setError('Please select a CSV file');
        setSelectedFile(null);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCSVUpload = async () => {
    if (!selectedFile) {
      setError('Please select a CSV file');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      setUploadResult(null);

      const response = await leadService.uploadLeadsFromCSV(selectedFile, clientId, agencyId);
      setUploadResult(response);
      
      if (onUploadComplete) {
        onUploadComplete(response);
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'Failed to upload CSV file';
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleS3Upload = async () => {
    if (!s3Config.bucket || !s3Config.key) {
      setError('Please provide both S3 bucket and key');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      setUploadResult(null);

      const response = await leadService.uploadLeadsFromS3(s3Config);
      setUploadResult(response);
      
      if (onUploadComplete) {
        onUploadComplete(response);
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'Failed to upload from S3';
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = () => {
    if (uploadMode === 'csv') {
      handleCSVUpload();
    } else {
      handleS3Upload();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4 border-b border-gray-200 pb-4">
        <button
          type="button"
          onClick={() => {
            setUploadMode('csv');
            setError(null);
            setUploadResult(null);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            uploadMode === 'csv'
              ? 'bg-blue-100 text-blue-700 font-medium'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          CSV Upload
        </button>
        <button
          type="button"
          onClick={() => {
            setUploadMode('s3');
            setError(null);
            setUploadResult(null);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            uploadMode === 's3'
              ? 'bg-blue-100 text-blue-700 font-medium'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Cloud className="w-4 h-4" />
          S3 Integration
        </button>
      </div>
      {uploadMode === 'csv' && (
        <div className="space-y-4">
          <div
            onDrop={handleFileDrop}
            onDragOver={handleDragOver}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              selectedFile
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 hover:border-blue-400 bg-gray-50'
            }`}
          >
            {selectedFile ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2 text-green-700">
                  <CheckCircle className="w-6 h-6" />
                  <span className="font-medium">{selectedFile.name}</span>
                </div>
                <div className="text-sm text-gray-600">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1 mx-auto"
                >
                  <X className="w-4 h-4" />
                  Remove file
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                <div>
                  <label 
                    htmlFor="csv-file-input"
                    className="cursor-pointer inline-block"
                  >
                    <span className="text-blue-600 hover:text-blue-700 font-medium">
                      Click to upload
                    </span>
                    <span className="text-gray-600"> or drag and drop</span>
                  </label>
                  <input
                    id="csv-file-input"
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,text/csv,application/vnd.ms-excel"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
                <p className="text-sm text-gray-500">
                  CSV file only
                </p>
              </div>
            )}
          </div>

          <div className="text-sm text-gray-600 bg-blue-50 p-4 rounded-lg">
            <p className="font-medium mb-1">CSV Format Requirements:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Email is required, other fields are optional</li>
              <li>Duplicate emails will be skipped</li>
            </ul>
          </div>
        </div>
      )}

      {/* S3 Upload Mode */}
      {uploadMode === 's3' && (
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-700">
              Upload leads from a CSV file stored in your S3 bucket. The file will be processed and imported into your internal database.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                S3 Bucket Name *
              </label>
              <input
                type="text"
                value={s3Config.bucket}
                onChange={(e) => setS3Config({ ...s3Config, bucket: e.target.value })}
                placeholder="my-leads-bucket"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                S3 Key (File Path) *
              </label>
              <input
                type="text"
                value={s3Config.key}
                onChange={(e) => setS3Config({ ...s3Config, key: e.target.value })}
                placeholder="leads/2024/january-leads.csv"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                The full path to your CSV file in S3
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="skipHeader"
                checked={s3Config.skipHeader}
                onChange={(e) => setS3Config({ ...s3Config, skipHeader: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="skipHeader" className="text-sm text-gray-700">
                Skip header row (first row contains column names)
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Upload Failed</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Upload Result */}
      {uploadResult && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-green-900">Upload Successful!</p>
              <p className="text-sm text-green-700">{uploadResult.message}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div>
              <div className="text-xs text-green-700 mb-1">Total Rows</div>
              <div className="text-lg font-bold text-green-900">
                {uploadResult.summary.total.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-green-700 mb-1">Imported</div>
              <div className="text-lg font-bold text-green-900">
                {uploadResult.summary.imported.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-green-700 mb-1">Duplicates</div>
              <div className="text-lg font-bold text-orange-700">
                {uploadResult.summary.duplicates.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-green-700 mb-1">Invalid</div>
              <div className="text-lg font-bold text-red-700">
                {uploadResult.summary.invalid.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleUpload}
          disabled={uploading || (uploadMode === 'csv' && !selectedFile) || (uploadMode === 's3' && (!s3Config.bucket || !s3Config.key))}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
        >
          {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
          {uploading ? 'Uploading...' : 'Upload Leads'}
        </button>
      </div>
    </div>
  );
};

export default LeadUpload;

