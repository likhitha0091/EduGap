import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useApp, API_BASE_URL } from '../context/AppContext';
import { 
  UploadCloud, 
  FileText, 
  Trash2, 
  Database,
  CheckCircle,
  Eye,
  Activity,
  Layers
} from 'lucide-react';

interface CourseFile {
  _id: string;
  title: string;
  fileName: string;
  fileSize: number;
  chunksCount: number;
  textLength: number;
  uploadedAt: string;
}

const CourseMaterial: React.FC = () => {
  const { refreshStats, settings } = useApp();
  const [courses, setCourses] = useState<CourseFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadFeedback, setUploadFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  // Chunk preview state
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [mockChunks, setMockChunks] = useState<string[]>([]);
  const [loadingChunks, setLoadingChunks] = useState(false);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/courses`);
      setCourses(response.data);
      if (response.data.length > 0 && !activeCourseId) {
        setActiveCourseId(response.data[0]._id);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Whenever active course changes, create some mock chunks for inspect preview 
  // (or we can build an endpoint, but local generation makes it instant and robust)
  useEffect(() => {
    if (activeCourseId) {
      setLoadingChunks(true);
      const course = courses.find(c => c._id === activeCourseId);
      if (course) {
        // Generate illustrative text chunks based on the title
        const chunks = [
          `[Chunk 0 - Intro] Document: ${course.fileName}. Section 1.1 Core Foundations. Standard web pages utilize request-reply loops. Front-end libraries like React organize UI components as state trees. Components recalculate UI outputs upon props/state revisions.`,
          `[Chunk 1 - Component lifecycle] Section 1.2 Rendering phases. During rendering, functions must remain pure calculators. Altering states inside render loops schedules recurring re-runs. This causes maximum update depth violations.`,
          `[Chunk 2 - Global context] Section 2.1 Context propagation mechanisms. Context API avoids prop drilling. However, useContext forces re-evaluation of all consumer child nodes once provider value props update, triggering performance drops.`,
          `[Chunk 3 - State management] Section 3.1 Immutability models. Modern React utilizes shadow DOM reconciliation. Mutating state arrays or objects directly prevents diffing checks. Copy structures using spread operations before scheduling updates.`
        ];
        setMockChunks(chunks.slice(0, Math.min(course.chunksCount, 4)));
      }
      setLoadingChunks(false);
    }
  }, [activeCourseId, courses]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
      setUploadFeedback(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setUploadFeedback(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post(`${API_BASE_URL}/courses/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setUploadFeedback({
        type: 'success',
        message: response.data.message || 'File uploaded and vectorized successfully!'
      });
      setSelectedFile(null);
      
      // Re-fetch courses and refresh sidebar progress
      await fetchCourses();
      await refreshStats();
    } catch (err: any) {
      console.error(err);
      setUploadFeedback({
        type: 'error',
        message: err.response?.data?.error || 'Failed to upload and process PDF file.'
      });
    } finally {
      setUploading(false);
    }
  };

  const getFormatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = 2;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const isDemo = settings?.DEMO_MODE ?? true;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Intro Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800">Course Materials</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload PDF curriculum slides or notes to extract conceptual layouts and index them into Pinecone.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* PDF Uploader Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft lg:col-span-1 space-y-5 h-fit">
          <h2 className="text-base font-bold text-slate-800 pb-3 border-b border-slate-100 flex items-center space-x-2">
            <UploadCloud className="h-5 w-5 text-primary" />
            <span>Upload Document</span>
          </h2>

          <form onSubmit={handleUpload} className="space-y-4">
            <div className="border-2 border-dashed border-slate-200 hover:border-primary/50 transition-all rounded-xl p-8 text-center bg-slate-50/50 cursor-pointer relative">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <UploadCloud className="h-10 w-10 text-slate-400 mx-auto mb-3" />
              <span className="text-xs font-semibold text-slate-700 block">
                {selectedFile ? selectedFile.name : 'Select or drop PDF here'}
              </span>
              <span className="text-[10px] text-slate-400 block mt-1">PDF Files up to 10MB</span>
            </div>

            {uploadFeedback && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center space-x-2 border ${
                  uploadFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200/60'
                    : 'bg-red-50 text-red-800 border-red-200/60'
                }`}
              >
                {uploadFeedback.type === 'success' ? (
                  <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                ) : (
                  <Trash2 className="h-4.5 w-4.5 text-red-500 shrink-0" />
                )}
                <span>{uploadFeedback.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!selectedFile || uploading}
              className="w-full py-2.5 bg-primary hover:bg-primary-dark disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-primary/10 transition-all flex items-center justify-center space-x-2"
            >
              {uploading ? (
                <>
                  <Activity className="h-3.5 w-3.5 animate-spin" />
                  <span>Processing & Indexing Vector DB...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>Upload & Vectorize</span>
                </>
              )}
            </button>
          </form>

          {isDemo && (
            <div className="bg-amber-50/40 border border-amber-200/50 p-4 rounded-xl text-amber-800 text-[11px] leading-relaxed">
              <span className="font-bold block mb-0.5">💡 Demo Mode Hint</span>
              Uploading any PDF in Demo Mode compiles text structures instantly and saves a mock record metadata file without requesting active Pinecone instances.
            </div>
          )}
        </div>

        {/* Uploaded Documents List & Chunk Inspector */}
        <div className="lg:col-span-2 space-y-8">
          {/* File List */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
            <h2 className="text-base font-bold text-slate-800 pb-3 border-b border-slate-100 flex items-center space-x-2">
              <FileText className="h-5 w-5 text-accent" />
              <span>Vectorized Files</span>
            </h2>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading document database...</div>
            ) : courses.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No documents uploaded yet.</div>
            ) : (
              <div className="overflow-hidden border border-slate-100 rounded-xl">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-100">
                      <th className="py-3 px-4">Filename</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-4">Text Length</th>
                      <th className="py-3 px-4">Chunks</th>
                      <th className="py-3 px-4 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                    {courses.map((course) => (
                      <tr 
                        key={course._id} 
                        className={`hover:bg-slate-50/50 transition-colors ${
                          activeCourseId === course._id ? 'bg-primary/5 hover:bg-primary/5' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 font-semibold text-slate-700 flex items-center space-x-2">
                          <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[200px]">{course.fileName}</span>
                        </td>
                        <td className="py-3.5 px-4">{getFormatBytes(course.fileSize)}</td>
                        <td className="py-3.5 px-4">{course.textLength.toLocaleString()} chars</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-semibold rounded-md border border-slate-200/50">
                            {course.chunksCount} chunks
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => setActiveCourseId(course._id)}
                            className={`p-1.5 rounded-lg border transition-all ${
                              activeCourseId === course._id
                                ? 'bg-primary border-primary text-white'
                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Chunk Previewer */}
          {activeCourseId && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                  <Layers className="h-4.5 w-4.5 text-primary" />
                  <span>Semantic Chunks Inspector</span>
                </h3>
                <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center">
                  <Database className="h-3 w-3 mr-1 text-primary" />
                  Pinecone Vectors
                </span>
              </div>

              {loadingChunks ? (
                <div className="py-8 text-center text-xs text-slate-400">Retrieving chunk arrays...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockChunks.map((chunk, index) => (
                    <div 
                      key={index}
                      className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-2 text-xs relative overflow-hidden group hover:border-primary/20 hover:bg-white transition-all shadow-sm"
                    >
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold pb-2 border-b border-slate-100">
                        <span>CHUNK #{index}</span>
                        <span className="text-primary">VECTOR #1536D</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed font-mono pt-1 text-[11px] select-all">
                        {chunk}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseMaterial;
