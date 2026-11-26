import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { addProduct } from "../service/api";

const productSchema = z.object({
  laptopName: z.string().min(2, "Laptop name must be at least 2 characters"),
  shopName: z.string().min(2, "Shop name must be at least 2 characters"),
  price: z.string().min(1, "Price is required"),
  location: z.string().min(1, "Location is required"),
  image: z.custom((files) => {
    if (!files || files.length === 0) return true;
    return ["image/jpeg", "image/png", "image/webp"].includes(files[0].type)
      && files[0].size <= 5 * 1024 * 1024;
  }, "Choose a JPG, PNG, or WebP image up to 5 MB").optional(),
});

// react component //
function AdminAddProduct() { 
  const { register, handleSubmit, formState: { errors } } =useForm({ resolver: zodResolver(productSchema) }); //manager of form that returns register, handleSubmit, and formState with errors

  // ek function hai jo tab chalta hai jab validation pass ho jaye. data mein form ki values aati hain//
  async function myFormSubmissionFunction(data) {
    try {
      const response = await addProduct(data); //backend ko request bhejta hai (yeh api.js wala function hai). await ka matlab hai ke jab tak server jawab na de, yahin ruko. Jawab response mein aata hai.
      alert(response.data);//server ka message popup mein dikhata hai. Controller ne res.status(201).send("Product added successfully. ID: ...") bheja tha, to response.data mein yehi text hota hai.
    } catch (error) { //tab chalta hai jab request fail ho jaye (server band ho, ya controller ne 500 bheja ho).
      alert(error.response?.data || "Product add failed");
    }
  }

  //component jo HTML (JSX) screen par dikhana chahta hai, woh yahan likhte hain.
  return (
    <div className="container py-5"><div className="row justify-content-center"><div className="col-12 col-sm-10 col-md-8 col-lg-6">
      <div className="card shadow-sm border-0 rounded-4"><div className="card-body p-4 p-md-5">
        <h2 className="text-center fw-bold mb-4">Add Product</h2>


        <form onSubmit={handleSubmit(myFormSubmissionFunction)}>

          <div className="mb-3"><label htmlFor="laptopName" className="form-label">Laptop name</label><input type="text" className="form-control form-control-lg" id="laptopName" placeholder="e.g. Dell Latitude 5420" 
          {...register("laptopName")} />{errors.laptopName && <span className="text-danger">{errors.laptopName.message}</span>}</div>


          <div className="mb-3"><label htmlFor="shopName" className="form-label">Shop name</label><input type="text" className="form-control form-control-lg" id="shopName" placeholder="e.g. Abbottabad Computers" 
          {...register("shopName")} /> 
          {errors.shopName && <span className="text-danger">{errors.shopName.message}</span>}</div> 


          <div className="mb-3"><label htmlFor="price" className="form-label">Price (PKR)</label><input type="number" className="form-control form-control-lg" id="price" placeholder="75000" 
          {...register("price")} />{errors.price && <span className="text-danger">{errors.price.message}</span>}</div>


          <div className="mb-4"><label htmlFor="location" className="form-label">Location</label><select className="form-select form-select-lg" id="location" 
          {...register("location")}><option value="">Select location</option><option>Abbottabad</option><option>Mandian</option><option>Havelian</option></select>{errors.location && <span className="text-danger">{errors.location.message}</span>}</div>

          <div className="mb-4"><label htmlFor="image" className="form-label">Product image (optional)</label><input type="file" className="form-control form-control-lg" id="image" accept="image/jpeg,image/png,image/webp" {...register("image")} />{errors.image && <span className="text-danger">{errors.image.message}</span>}</div>

          <button type="submit" className="btn btn-primary btn-lg w-100">Add Product</button>
        </form>
      </div></div>
    </div></div></div>
  );
}

export default AdminAddProduct;
