import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../Context/AppContext';
import { assets, categories as assetCategories } from '../../assets/assets';
import toast from 'react-hot-toast';
import { Fish, Scale } from 'lucide-react';
import CutOptionsEditor from '../../Components/Seller/CutOptionsEditor';

function isFishAndSeafoodCategory(cat) {
  const c = String(cat || '').toLowerCase();
  return c.includes('seafood') || c.includes('fish');
}

function getEmptyPortionConfig() {
  return {
    type: 'NONE',
    minCountPerKg: '',
    maxCountPerKg: '',
    avgWholeFishKg: '',
  };
}

function formatPortionBadge(product) {
  const cfg = product?.fishPortionConfig || product?.fish_portion_config;
  if (cfg?.type === 'SMALL_FISH' && cfg.minCountPerKg) {
    return cfg.maxCountPerKg && cfg.maxCountPerKg !== cfg.minCountPerKg
      ? `${cfg.minCountPerKg}-${cfg.maxCountPerKg} pcs/kg`
      : `${cfg.minCountPerKg} pcs/kg`;
  }
  if (cfg?.type === 'BIG_FISH' && cfg.avgWholeFishKg) {
    return `Avg ${cfg.avgWholeFishKg} kg/fish`;
  }
  if (product?.pieces_per_kg) {
    return product.pieces_per_kg;
  }
  return null;
}

// --- MODAL COMPONENT ---
function ProductFormModal({ isOpen, onClose, productToEdit, onSave }) {
  const { axios, startLoading, stopLoading, fetchProducts } = useAppContext();

  // State for form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [weight, setWeight] = useState('');
  const [grossWeight, setGrossWeight] = useState('');
  const [piecesPerKg, setPiecesPerKg] = useState('');
  const [minimumWastage, setMinimumWastage] = useState('');
  const [cutTypes, setCutTypes] = useState([]);
  const [cutImages, setCutImages] = useState({});
  const [fishPortionConfig, setFishPortionConfig] = useState(getEmptyPortionConfig());
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const isFishCategory = isFishAndSeafoodCategory(category);

  // Load data when productToEdit changes
  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name || '');
      setDescription(Array.isArray(productToEdit.description) ? productToEdit.description.join('\n') : productToEdit.description || '');
      setCategory(productToEdit.category || '');
      setPrice(productToEdit.price || '');
      setOfferPrice(productToEdit.offer_price || '');
      setWeight(productToEdit.weight || '');
      setGrossWeight(productToEdit.gross_weight || '');
      setPiecesPerKg(productToEdit.pieces_per_kg || '');
      setMinimumWastage(productToEdit.minimum_wastage || '');
      setCutTypes(Array.isArray(productToEdit.cut_types) ? productToEdit.cut_types : []);
      setCutImages(productToEdit.cutImages || productToEdit.cut_images || {});
      const cfg = productToEdit.fishPortionConfig || productToEdit.fish_portion_config;
      if (cfg && cfg.type && cfg.type !== 'NONE') {
        setFishPortionConfig({
          type: cfg.type,
          minCountPerKg: cfg.minCountPerKg ?? '',
          maxCountPerKg: cfg.maxCountPerKg ?? '',
          avgWholeFishKg: cfg.avgWholeFishKg ?? '',
        });
      } else {
        setFishPortionConfig(getEmptyPortionConfig());
      }
      setExistingImages(productToEdit.image || []);
      setFiles([]);
    } else {
      // Reset form for "Add New"
      setName('');
      setDescription('');
      setCategory('');
      setPrice('');
      setOfferPrice('');
      setWeight('');
      setGrossWeight('');
      setPiecesPerKg('');
      setMinimumWastage('');
      setCutTypes([]);
      setCutImages({});
      setFishPortionConfig(getEmptyPortionConfig());
      setFiles([]);
      setExistingImages([]);
    }
  }, [productToEdit, isOpen]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name || !description || !category || !price || !offerPrice) {
      return toast.error("Please fill in all required fields.");
    }

    // For "Add", require at least one file. For "Edit", rely on existing images if no new file.
    if (!productToEdit && (files.length === 0 || files.every(f => !f))) {
      return toast.error("Please upload at least one image.");
    }

    let serializedPortion = {
      type: 'NONE',
      minCountPerKg: null,
      maxCountPerKg: null,
      avgWholeFishKg: null,
    };

    if (isFishCategory) {
      if (fishPortionConfig.type === 'SMALL_FISH') {
        const minC = Number(fishPortionConfig.minCountPerKg);
        const maxC = fishPortionConfig.maxCountPerKg ? Number(fishPortionConfig.maxCountPerKg) : minC;
        if (!minC || minC < 1) {
          return toast.error('Please enter Min Count per 1 Kg for Small / Count-Based Fish.');
        }
        serializedPortion = {
          type: 'SMALL_FISH',
          minCountPerKg: minC,
          maxCountPerKg: Math.max(minC, maxC),
          avgWholeFishKg: null,
        };
      } else if (fishPortionConfig.type === 'BIG_FISH') {
        const avgKg = Number(fishPortionConfig.avgWholeFishKg);
        if (!avgKg || avgKg <= 0) {
          return toast.error('Please enter Average Whole Fish Weight in Kg for Big / Whole Fish.');
        }
        serializedPortion = {
          type: 'BIG_FISH',
          minCountPerKg: null,
          maxCountPerKg: null,
          avgWholeFishKg: avgKg,
        };
      }
    }

    const filteredCutImages = {};
    cutTypes.forEach((c) => {
      if (cutImages[c]) filteredCutImages[c] = cutImages[c];
    });

    const productData = {
      name,
      description: description.trim().split('\n').filter(line => line.trim() !== ''),
      category,
      price,
      offerPrice,
      weight,
      grossWeight,
      piecesPerKg,
      minimumWastage,
      cutTypes,
      cutImages: filteredCutImages,
      fishPortionConfig: serializedPortion,
      existingImages: productToEdit ? existingImages : undefined
    };

    const formData = new FormData();
    formData.append('productData', JSON.stringify(productData));
    files.forEach(file => {
      if (file) formData.append('images', file);
    });

    try {
      startLoading();
      const response = productToEdit
        ? await axios.put(`/api/product/update/${productToEdit.id}`, formData)
        : await axios.post('/api/product/add', formData);

      const { data } = response;
      if (data.success) {
        toast.success(data.message);
        fetchProducts(); // Refresh list via AppContext
        if (onSave) onSave();
        onClose();
      } else {
        toast.error(data.message || "Failed to save product");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.message || "Network error while saving product");
    } finally {
      stopLoading();
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">

        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-2xl font-bold text-gray-800">
            {productToEdit ? "Edit Product" : "Add New Product"}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">

          {/* Images */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Product Images</label>
            <div className="flex flex-wrap gap-4">
              {/* New Uploads */}
              {Array(4).fill('').map((_, index) => (
                <label key={index} className="cursor-pointer group relative w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center hover:border-[#42cbf5] transition-colors">
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => {
                      const newFiles = [...files];
                      newFiles[index] = e.target.files[0];
                      setFiles(newFiles);
                    }}
                  />
                  {files[index] ? (
                    <img src={URL.createObjectURL(files[index])} className="w-full h-full object-cover rounded-xl" />
                  ) : (existingImages[index] && !files[index] ? (
                    <div className="relative w-full h-full">
                      <img src={existingImages[index]} className="w-full h-full object-cover rounded-xl opacity-50" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-white text-xs">Change</div>
                    </div>
                  ) : (
                    <img src={assets.upload_area} className="w-8 h-8 opacity-40 group-hover:opacity-100" />
                  ))}
                </label>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">Upload up to 4 images. Supported: JPG, PNG.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700">Product Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Fresh Salmon"
                className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-[#42cbf5] focus:ring-1 focus:ring-[#42cbf5] outline-none transition-all"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-[#42cbf5] outline-none bg-white"
              >
                <option value="">Select Category</option>
                {assetCategories.map((c, i) => (
                  <option key={i} value={c.path}>{c.text}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-[#42cbf5] outline-none resize-none"
              placeholder="Enter product details..."
            ></textarea>
          </div>

          {/* Prices */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700">Price</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-400">₹</span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full border border-gray-300 pl-8 pr-4 py-3 rounded-xl focus:border-[#42cbf5] outline-none"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700">Offer Price</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-400">₹</span>
                <input
                  type="number"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-full border border-gray-300 pl-8 pr-4 py-3 rounded-xl focus:border-[#42cbf5] outline-none"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          {/* Minimum Wastage & Net Weight */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700">Product Minimum Wastage</label>
              <input
                type="text"
                value={minimumWastage}
                onChange={(e) => setMinimumWastage(e.target.value)}
                className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-[#42cbf5] outline-none"
                placeholder="Ex. 15% - 20% trim / ~120g wastage"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700">Net Weight / Pack Info</label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-[#42cbf5] outline-none"
                placeholder="Ex. 500g (Net 340g-360g)"
              />
            </div>
          </div>

          {/* Gross Weight & Fish Count Coverage per Kg */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700">Gross / Pre-Cleaned Weight</label>
              <input
                type="text"
                value={grossWeight}
                onChange={(e) => setGrossWeight(e.target.value)}
                className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-[#42cbf5] outline-none"
                placeholder="Ex. 1 kg or 650g - 700g"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700">Fish Count / Pieces per Kg</label>
              <input
                type="text"
                value={piecesPerKg}
                onChange={(e) => setPiecesPerKg(e.target.value)}
                className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:border-[#42cbf5] outline-none"
                placeholder="Ex. 4 - 6 fish / kg"
              />
            </div>
          </div>

          {/* Fish Portion Configuration (Only for Fish & Seafood Category) */}
          {isFishCategory && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50/70 to-sky-50/70 border border-emerald-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0f3d2e] flex items-center gap-2">
                    <Fish size={16} className="text-[#0284c7]" />
                    Fish Portion Configuration
                  </h3>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Configure dynamic portion breakdown shown to seafood customers.
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#0f3d2e] border border-emerald-200">
                  Fish &amp; Seafood
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600">
                  Fish Portion Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { value: 'SMALL_FISH', label: 'Small / Count-Based Fish', hint: 'Mathi, Nethili, Pulli Motha' },
                    { value: 'BIG_FISH', label: 'Big / Whole Fish', hint: 'Vanjaram, Katla, Seer' },
                    { value: 'NONE', label: 'Not Configured', hint: 'Use standard pack text' },
                  ].map((opt) => {
                    const selected = fishPortionConfig.type === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setFishPortionConfig((prev) => ({
                            ...prev,
                            type: opt.value,
                          }))
                        }
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#0f3d2e] text-white border-[#0f3d2e] shadow-sm'
                            : 'bg-white text-gray-800 border-gray-200 hover:border-[#42cbf5]'
                        }`}
                      >
                        <p className="text-xs font-bold">{opt.label}</p>
                        <p className={`text-[11px] mt-0.5 ${selected ? 'text-sky-200' : 'text-gray-500'}`}>
                          {opt.hint}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {fishPortionConfig.type === 'SMALL_FISH' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Min Count per 1 Kg</label>
                    <input
                      type="number"
                      min="1"
                      value={fishPortionConfig.minCountPerKg}
                      onChange={(e) =>
                        setFishPortionConfig((prev) => ({ ...prev, minCountPerKg: e.target.value }))
                      }
                      placeholder="e.g. 10"
                      className="w-full border border-gray-300 bg-white px-3.5 py-2.5 rounded-xl text-sm focus:border-[#42cbf5] outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Max Count per 1 Kg</label>
                    <input
                      type="number"
                      min="1"
                      value={fishPortionConfig.maxCountPerKg}
                      onChange={(e) =>
                        setFishPortionConfig((prev) => ({ ...prev, maxCountPerKg: e.target.value }))
                      }
                      placeholder="e.g. 12"
                      className="w-full border border-gray-300 bg-white px-3.5 py-2.5 rounded-xl text-sm focus:border-[#42cbf5] outline-none"
                    />
                  </div>
                </div>
              )}

              {fishPortionConfig.type === 'BIG_FISH' && (
                <div className="space-y-1 pt-1 max-w-xs">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Scale size={13} className="text-[#0284c7]" />
                    Average Whole Fish Weight in Kg
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={fishPortionConfig.avgWholeFishKg}
                    onChange={(e) =>
                      setFishPortionConfig((prev) => ({ ...prev, avgWholeFishKg: e.target.value }))
                    }
                    placeholder="e.g. 1.0"
                    className="w-full border border-gray-300 bg-white px-3.5 py-2.5 rounded-xl text-sm focus:border-[#42cbf5] outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {/* Cutting Ways & Per-Cut Images Selector */}
          <CutOptionsEditor
            selectedCuts={cutTypes}
            setSelectedCuts={setCutTypes}
            cutImages={cutImages}
            setCutImages={setCutImages}
            existingProductImages={existingImages}
          />

          {/* Footer Actions */}
          <div className="pt-6 border-t border-gray-100 flex justify-end gap-3 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-3 rounded-xl bg-[#42cbf5] text-black font-bold hover:bg-[#1dc1f2] shadow-lg transition-transform active:scale-95"
            >
              {productToEdit ? "Save Changes" : "Add Product"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}


// --- MAIN PRODUCT LIST COMPONENT ---
function ProductList() {
  const { products, currency, axios, fetchProducts } = useAppContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null); // Custom confirmation modal
  const [isDeleting, setIsDeleting] = useState(false);

  const categories = [...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? product.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  async function toggleStock(id, inStock) {
    try {
      const { data } = await axios.post('/api/product/stock', { id, inStock });
      if (data.success) {
        fetchProducts();
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function confirmDeleteProduct() {
    if (!deleteCandidate) return;
    setIsDeleting(true);
    try {
      const { data } = await axios.delete(`/api/product/${deleteCandidate.id}`);
      if (data.success) {
        toast.success(data.message || "Product deleted successfully");
        fetchProducts();
        setDeleteCandidate(null);
      } else {
        toast.error(data.message || "Failed to delete product");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex-1 h-screen overflow-y-auto bg-gray-50/50 p-6 md:p-10">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Product Listing</h1>
          <p className="text-gray-500 mt-1">Manage your store inventory</p>
        </div>
        <button
          onClick={() => { setEditProduct(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-[#42cbf5] text-black px-6 py-3 rounded-xl font-bold hover:bg-[#1dc1f2] shadow-md transition-all active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Product
        </button>
      </div>

      {/* FILTERS */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <svg className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#42cbf5] outline-none"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full md:w-64 px-4 py-3 rounded-xl border border-gray-200 focus:border-[#42cbf5] outline-none bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((cat, index) => (
            <option key={index} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100 text-xs uppercase text-gray-500 font-semibold tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Min. Wastage</th>
                <th className="px-4 py-3.5">Fish Portion</th>
                <th className="px-4 py-3.5">Cutting Ways</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Offer Price</th>
                <th className="px-4 py-3.5 text-center">In Stock</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg border border-gray-200 p-1 bg-white shrink-0">
                        <img src={product.image[0]} alt="" className="w-full h-full object-contain" />
                      </div>
                      <div>
                        <span className="font-semibold text-gray-900 group-hover:text-black block">{product.name}</span>
                        {(product.pieces_per_kg || product.gross_weight) && (
                          <span className="text-[11px] font-medium text-sky-700">
                            {[product.gross_weight ? `Gross: ${product.gross_weight}` : '', product.pieces_per_kg].filter(Boolean).join(' • ')}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-gray-600">
                    <span className="bg-gray-100 px-2.5 py-1 rounded-full text-xs font-bold text-gray-600 uppercase tracking-wide whitespace-nowrap">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-amber-700">
                    {product.minimum_wastage ? (
                      <span className="bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full text-xs whitespace-nowrap">
                        {product.minimum_wastage}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">Not set</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    {formatPortionBadge(product) ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-[#0f3d2e] border border-emerald-200 text-xs font-bold whitespace-nowrap">
                        {formatPortionBadge(product)}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    {Array.isArray(product.cut_types) && product.cut_types.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-bold text-[#0f3d2e]">
                          {product.cut_types.length} {product.cut_types.length === 1 ? 'way' : 'ways'}
                        </span>
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {product.cut_types.map((cut, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-full bg-sky-50 text-[#0284c7] border border-sky-200 text-[11px] font-semibold">
                              {cut}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Not set</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-gray-900">{currency}{product.price}</td>
                  <td className="px-4 py-3.5 font-bold text-green-600">{currency}{product.offer_price || '-'}</td>

                  {/* Stock Toggle */}
                  <td className="px-4 py-3.5 text-center">
                    <label className="relative inline-flex items-center cursor-pointer justify-center">
                      <input
                        onChange={() => toggleStock(product.id, !product.in_stock)}
                        checked={product.in_stock !== false}
                        type="checkbox"
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-[#42cbf5] peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </label>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => { setEditProduct(product); setIsModalOpen(true); }}
                        className="p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setDeleteCandidate(product)}
                        className="p-2 text-gray-500 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-gray-400">
                    <p className="text-lg">No products found</p>
                    <button onClick={() => { setEditProduct(null); setIsModalOpen(true); }} className="text-[#42cbf5] hover:underline mt-2">Add a new product</button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RENDER MODAL */}
      <ProductFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productToEdit={editProduct}
        onSave={fetchProducts}
      />

      {/* CUSTOM CONFIRMATION NOTIFY MODAL */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-gray-100 flex flex-col items-center text-center">
            <div className="w-14 h-14 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Product</h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Are you sure you want to delete <span className="font-semibold text-gray-800">"{deleteCandidate.name}"</span>? This action cannot be undone.
            </p>

            <div className="flex w-full gap-3">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteProduct}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 shadow-md shadow-red-200 transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  "Yes, Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductList;
