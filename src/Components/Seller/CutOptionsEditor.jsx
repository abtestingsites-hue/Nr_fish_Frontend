import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useAppContext } from '../../Context/AppContext';

export const DEFAULT_CUT_PRESETS = [
  'Curry Cut',
  'Cube Cut',
  'Steaks',
  'Boneless Fillet',
  'Whole Cleaned',
  'Finger Cut',
];

/**
 * Admin selector for managing cutting ways AND uploading per-cut preview photos
 * so customers see exact visual cut previews on the storefront.
 */
function CutOptionsEditor({
  selectedCuts = [],
  setSelectedCuts,
  cutImages = {},
  setCutImages,
  existingProductImages = [],
}) {
  const { axios } = useAppContext();
  const [customCut, setCustomCut] = useState('');
  const [uploadingCut, setUploadingCut] = useState('');

  const allOptions = Array.from(new Set([...DEFAULT_CUT_PRESETS, ...selectedCuts]));

  const toggleCut = (cutName) => {
    setSelectedCuts((prev) =>
      prev.includes(cutName) ? prev.filter((c) => c !== cutName) : [...prev, cutName]
    );
  };

  const addCustomCut = () => {
    const cleaned = customCut.trim();
    if (!cleaned) return;
    if (!selectedCuts.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
      setSelectedCuts((prev) => [...prev, cleaned]);
    }
    setCustomCut('');
  };

  const handleCutFileUpload = async (cutName, file) => {
    if (!file || !setCutImages) return;
    setUploadingCut(cutName);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await axios.post('/api/upload', formData);
      if (data.success && data.url) {
        setCutImages((prev) => ({
          ...prev,
          [cutName]: data.url,
        }));
        toast.success(`Cut image uploaded for ${cutName}`);
      } else {
        toast.error(data.message || 'Upload failed');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload cut image');
    } finally {
      setUploadingCut('');
    }
  };

  const clearCutImage = (cutName) => {
    if (!setCutImages) return;
    setCutImages((prev) => {
      const next = { ...prev };
      delete next[cutName];
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-bold text-gray-700">
            Cutting Ways / Options
          </label>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0f3d2e] border border-emerald-200">
            {selectedCuts.length} {selectedCuts.length === 1 ? 'way' : 'ways'} selected
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {allOptions.map((cut) => {
            const active = selectedCuts.includes(cut);
            return (
              <button
                key={cut}
                type="button"
                onClick={() => toggleCut(cut)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0f3d2e] text-white border-[#0f3d2e] shadow-xs'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-[#42cbf5]'
                }`}
              >
                {active ? `✓ ${cut}` : `+ ${cut}`}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={customCut}
            onChange={(e) => setCustomCut(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomCut();
              }
            }}
            placeholder="Add custom cut (e.g. Boneless Cubes, Select Curry Cut)..."
            className="flex-1 border border-gray-300 px-3.5 py-2 rounded-xl text-sm focus:border-[#42cbf5] outline-none bg-white"
          />
          <button
            type="button"
            onClick={addCustomCut}
            className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Add Cut
          </button>
        </div>
      </div>

      {/* Per-Cut Image Uploader */}
      {selectedCuts.length > 0 && setCutImages && (
        <div className="rounded-2xl border border-sky-200/80 bg-sky-50/40 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                <ImageIcon size={14} className="text-[#0284c7]" />
                Per-Cut Preview Images (Shown to Customers)
              </p>
              <p className="text-[11px] text-gray-500">
                Upload a photo for each cut so customers visually see how the fish will be cut.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {selectedCuts.map((cutName) => {
              const currentImg = cutImages?.[cutName];
              const isUploading = uploadingCut === cutName;
              return (
                <div
                  key={cutName}
                  className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-gray-200"
                >
                  <div className="w-16 h-14 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {isUploading ? (
                      <Loader2 size={18} className="animate-spin text-[#0284c7]" />
                    ) : currentImg ? (
                      <img src={currentImg} alt={cutName} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon size={18} className="text-gray-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-xs font-bold text-gray-800 truncate">{cutName}</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0f3d2e] hover:bg-[#134e3a] text-white text-[11px] font-bold cursor-pointer">
                        <Upload size={11} />
                        {currentImg ? 'Change' : 'Upload'}
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          disabled={isUploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleCutFileUpload(cutName, f);
                            e.target.value = '';
                          }}
                        />
                      </label>

                      {currentImg && (
                        <button
                          type="button"
                          onClick={() => clearCutImage(cutName)}
                          title="Clear cut image"
                          className="p-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>

                    {existingProductImages.length > 0 && (
                      <div className="flex items-center gap-1 pt-0.5">
                        <span className="text-[10px] text-gray-400">Or pick:</span>
                        {existingProductImages.slice(0, 3).map((url, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCutImages((prev) => ({ ...prev, [cutName]: url }))}
                            className={`w-5 h-5 rounded overflow-hidden border cursor-pointer ${
                              currentImg === url ? 'border-[#0284c7] ring-1 ring-[#0284c7]' : 'border-gray-200 opacity-70 hover:opacity-100'
                            }`}
                            title={`Use product image ${idx + 1}`}
                          >
                            <img src={url} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default CutOptionsEditor;
