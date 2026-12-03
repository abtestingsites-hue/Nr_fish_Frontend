import React, { useEffect, useRef, useState } from 'react';
import { Video, Upload, CheckCircle2, RotateCcw, X, Camera } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ANGLES = [
  { key: 'top', label: 'Top Angle', sec: '0.0s – 0.9s' },
  { key: 'bottom', label: 'Bottom Angle', sec: '0.9s – 1.8s' },
  { key: 'left', label: 'Left Side', sec: '1.8s – 2.6s' },
  { key: 'right', label: 'Right Side', sec: '2.6s – 3.5s' },
];

function ParcelVideoModal({ order, onClose, onVerified }) {
  const videoPreviewRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const timerRef = useRef(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [recording, setRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedUrl, setRecordedUrl] = useState('');
  const [durationSec, setDurationSec] = useState(3.5);
  const [uploading, setUploading] = useState(false);

  const stopCamera = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    let active = true;
    const initCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Live camera unavailable in this browser. Upload a 3s 360° clip below.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream;
        }
        setCameraReady(true);
      } catch {
        if (active) {
          setCameraError('Camera permission denied or no camera detected. You can upload a 3s 360° video file below.');
        }
      }
    };
    initCamera();
    return () => {
      active = false;
      stopCamera();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, []);

  const startLiveRecording = () => {
    if (!streamRef.current || typeof MediaRecorder === 'undefined') return;
    const chunks = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '';
    const recorder = mimeType
      ? new MediaRecorder(streamRef.current, { mimeType })
      : new MediaRecorder(streamRef.current);

    recorderRef.current = recorder;
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      setRecordedBlob(blob);
      setRecordedUrl(URL.createObjectURL(blob));
      setDurationSec(3.5);
      setRecording(false);
    };

    setElapsedMs(0);
    setRecording(true);
    recorder.start(200);

    const startTime = Date.now();
    timerRef.current = setInterval(() => {
      const diff = Date.now() - startTime;
      setElapsedMs(diff);
      if (diff >= 3500) {
        clearInterval(timerRef.current);
        if (recorder.state === 'recording') recorder.stop();
      }
    }, 100);
  };

  const handleFileFallback = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.src = objUrl;
    probe.onloadedmetadata = () => {
      const dur = Number(probe.duration || 3);
      if (dur < 2.5) {
        toast.error('Please select a video that is at least 3 seconds covering top, bottom, left & right angles.');
        URL.revokeObjectURL(objUrl);
        return;
      }
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      setRecordedBlob(file);
      setRecordedUrl(objUrl);
      setDurationSec(dur);
    };
    probe.onerror = () => {
      // Fallback if metadata probe unavailable
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      setRecordedBlob(file);
      setRecordedUrl(objUrl);
      setDurationSec(3.0);
    };
  };

  const handleUploadAndVerify = async () => {
    if (!recordedBlob) {
      toast.error('Record or choose a 3s 360° parcel video first');
      return;
    }
    const token = localStorage.getItem('dToken');
    setUploading(true);
    try {
      const fd = new FormData();
      const filename = recordedBlob instanceof File ? recordedBlob.name : `parcel-360-${order.id}.webm`;
      fd.append('video', recordedBlob, filename);
      fd.append('orderId', String(order.id));
      fd.append('durationSec', String(durationSec));

      const { data } = await axios.post('/api/delivery/order/upload-video', fd, {
        headers: {
          token,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (data.success) {
        toast.success('360° parcel video uploaded & verified!');
        stopCamera();
        onVerified?.(data);
        onClose();
      } else {
        toast.error(data.message || 'Verification upload failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload 360° parcel video');
    } finally {
      setUploading(false);
    }
  };

  const activeAngleIndex = Math.min(3, Math.floor((elapsedMs / 3500) * 4));

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#071f17] to-[#0f3d2e] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Video size={20} className="text-[#42cbf5]" />
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                360° Parcel Inspection (Order #{order.id})
              </h3>
              <p className="text-[11px] text-[#42cbf5]">Record 3s video: Top, Bottom, Left & Right</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Guided 4-Angle Progress Chips */}
          <div className="grid grid-cols-4 gap-1.5">
            {ANGLES.map((ang, idx) => {
              const completed = recordedBlob || (recording && idx < activeAngleIndex);
              const current = recording && idx === activeAngleIndex;
              return (
                <div
                  key={ang.key}
                  className={`p-2 rounded-xl text-center border text-[11px] font-bold transition-all ${
                    completed
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : current
                      ? 'bg-[#42cbf5]/20 border-[#42cbf5] text-[#0f3d2e] ring-2 ring-[#42cbf5]/40'
                      : 'bg-gray-50 border-gray-200 text-gray-500'
                  }`}
                >
                  <p className="truncate">{ang.label}</p>
                  <p className="text-[9px] font-normal opacity-80">{ang.sec}</p>
                </div>
              );
            })}
          </div>

          {/* Camera Feed OR Recorded Clip Preview */}
          <div className="relative w-full h-56 rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center border border-gray-200">
            {recordedUrl ? (
              <video src={recordedUrl} controls className="w-full h-full object-cover" />
            ) : cameraReady ? (
              <>
                <video
                  ref={videoPreviewRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {recording && (
                  <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 shadow">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    Recording {(elapsedMs / 1000).toFixed(1)}s / 3.5s
                  </div>
                )}
              </>
            ) : (
              <div className="text-center px-5 text-gray-300 text-xs space-y-2">
                <Camera size={30} className="mx-auto text-[#42cbf5]" />
                <p>{cameraError || 'Initializing camera...'}</p>
              </div>
            )}
          </div>

          {/* Action Controls */}
          <div className="space-y-2.5">
            {!recordedBlob ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                {cameraReady && (
                  <button
                    type="button"
                    disabled={recording}
                    onClick={startLiveRecording}
                    className="flex-1 py-3 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3b] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Camera size={16} className="text-[#42cbf5]" />
                    {recording ? 'Rotating 360°...' : 'Record Live 3.5s 360°'}
                  </button>
                )}

                <label className="flex-1 py-3 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 border border-[#42cbf5]/60 text-[#0f3d2e] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer text-center">
                  <Upload size={16} />
                  <span>Upload 3s Clip</span>
                  <input
                    type="file"
                    accept="video/*"
                    capture="environment"
                    onChange={handleFileFallback}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
                    setRecordedBlob(null);
                    setRecordedUrl('');
                  }}
                  className="px-4 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw size={15} /> Retake
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleUploadAndVerify}
                  className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-md"
                >
                  <CheckCircle2 size={16} />
                  {uploading ? 'Verifying Upload...' : 'Verify & Unlock Delivery OTP'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ParcelVideoModal;
