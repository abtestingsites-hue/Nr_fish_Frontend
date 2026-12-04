 import React, { useState } from 'react'
import { assets, categories } from '../../assets/assets';
import { useAppContext } from '../../Context/AppContext';
import toast from 'react-hot-toast';
import CutOptionsEditor from '../../Components/Seller/CutOptionsEditor';
 
 function AddProduct() {

    const [files, setFiles] = useState([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [price, setPrice] = useState('');
    const [offerPrice, setOfferPrice] = useState('');
    const [weight, setWeight] = useState('');
    const [minimumWastage, setMinimumWastage] = useState('');
    const [cutTypes, setCutTypes] = useState([]);
    const {axios, startLoading, stopLoading} = useAppContext();

  async function onSubmitHandler(event) {
  event.preventDefault();

  if (
    !name || !description || !category ||
    !price || !offerPrice ||
    files.length === 0 || files.every(file => !file)
  ) {
    toast.error("Please fill in all fields and upload at least one image.");
    return;
  }

  const productData = {
    name,
    description: description.trim().split('\n').filter(line => line.trim() !== ''),
    category,
    price,
    offerPrice,
    weight,
    minimumWastage,
    cutTypes
  };

  const formData = new FormData();
  formData.append('productData', JSON.stringify(productData));
  files.forEach(file => {
    if (file) formData.append('images', file);
  });

  try {
    startLoading(); 
    const { data } = await axios.post('/api/product/add', formData);

    if (data.success) {
      toast.success(data.message);
      setName('');
      setDescription('');
      setCategory('');
      setPrice('');
      setOfferPrice('');
      setWeight('');
      setMinimumWastage('');
      setCutTypes([]);
      setFiles([]);
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    toast.error(error.message);
  } finally {
    stopLoading(); 
  }
}

   return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll flex flex-col
    justify-between ">
    <form onSubmit={onSubmitHandler} className="md:p-10 p-4 space-y-5 max-w-lg">
        <div>
            <p className="text-base font-medium">Product Image</p>
            <div className="flex flex-wrap items-center gap-3 mt-2">
                {Array(4).fill('').map((_, index) => (
                    <label key={index} htmlFor={`image${index}`}>
                        <input onChange={(e)=>{
                            const updatedFiles=[...files];
                            updatedFiles[index] = e.target.files[0]
                            setFiles(updatedFiles)
                        }} accept="image/*" type="file" id={`image${index}`} hidden />

                        <img className="max-w-24 cursor-pointer" src={files[index] ? 
                            URL.createObjectURL(files[index]) : assets.upload_area } alt="uploadArea" width={100} height={100} />
                    </label>
                ))}
            </div>
        </div>
        <div className="flex flex-col gap-1 max-w-md">
            <label className="text-base font-medium" htmlFor="product-name">Product Name</label>
            <input onChange={(e)=> setName(e.target.value)} value={name} id="product-name" type="text" placeholder="Type here" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" required />
        </div>
        <div className="flex flex-col gap-1 max-w-md">
            <label className="text-base font-medium" htmlFor="product-description">Product Description</label>
            <textarea onChange={(e)=> setDescription(e.target.value)} value={description}
            id="product-description" rows={4} className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none" placeholder="Type here" required></textarea>
        </div>
        <div className="w-full flex flex-col gap-1">
            <label className="text-base font-medium" htmlFor="category">Category</label>
            <select onChange={(e)=> setCategory(e.target.value)} value={category}
             id="category" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40">
                <option value="">Select Category</option>
                {categories.map((item, index)=>(
                    <option key={index} value={item.path}>{item.path}</option>
                ))}
            </select>
        </div>
        <div className="flex items-center gap-5 flex-wrap">
            <div className="flex-1 flex flex-col gap-1 w-32">
                <label className="text-base font-medium" htmlFor="product-price">Product Price</label>
                <input onChange={(e)=> setPrice(e.target.value)} value={price} 
                id="product-price" type="number" placeholder="0" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" required />
            </div>
            <div className="flex-1 flex flex-col gap-1 w-32">
                <label className="text-base font-medium" htmlFor="offer-price">Offer Price</label>
                <input onChange={(e)=> setOfferPrice(e.target.value)} value={offerPrice} 
                id="offer-price" type="number" placeholder="0" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" required />
            </div>
        </div>
        <div className="flex items-center gap-5 flex-wrap">
            <div className="flex-1 flex flex-col gap-1 min-w-[180px]">
                <label className="text-base font-medium" htmlFor="minimum-wastage">Product Minimum Wastage</label>
                <input onChange={(e)=> setMinimumWastage(e.target.value)} value={minimumWastage}
                id="minimum-wastage" type="text" placeholder="Ex. 15% - 20% trim" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" />
            </div>
            <div className="flex-1 flex flex-col gap-1 min-w-[180px]">
                <label className="text-base font-medium" htmlFor="product-weight">Net Weight / Pack Info</label>
                <input onChange={(e)=> setWeight(e.target.value)} value={weight}
                id="product-weight" type="text" placeholder="Ex. 500g" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" />
            </div>
        </div>
        <CutOptionsEditor selectedCuts={cutTypes} setSelectedCuts={setCutTypes} />
        <button className="cursor-pointer hover:bg-primary-dull px-8 py-2.5 bg-primary text-white font-medium rounded">ADD</button>
    </form>
</div>
   )
 }
 
 export default AddProduct;