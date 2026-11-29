import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getProducts, placeOrder } from "../service/api";

const orderSchema = z.object({
  productId: z.string().min(1, "Laptop is required"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phoneNumber: z.string().min(10, "Phone number is required"),
  deliveryAddress: z.string().min(10, "Address must be at least 10 characters"),
});

function CustomerAddOrder() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(orderSchema) });

  useEffect(() => {
    getProducts()
      .then((response) => setProducts(response.data))
      .catch((error) => {
        setProductsError(error.response?.data || "Could not load products");
      })
      .finally(() => setLoadingProducts(false));
  }, []);

  async function myFormSubmissionFunction(data) {
    try {
      const response = await placeOrder(data);
      alert(`${response.data.message}. Order number: ${response.data.data.orderNumber}`);
    } catch (error) {
      alert(error.response?.data?.error?.message || "Order failed");
    }
  }

  return (
    <div className="container py-5"><div className="row justify-content-center"><div className="col-12 col-sm-10 col-md-8 col-lg-6">
      <div className="card shadow-sm border-0 rounded-4"><div className="card-body p-4 p-md-5">
        <h2 className="text-center fw-bold mb-4">Place Order</h2>
        {productsError && <div className="alert alert-danger" role="alert">{productsError}</div>}
        <form onSubmit={handleSubmit(myFormSubmissionFunction)}>
          <div className="mb-3"><label htmlFor="productId" className="form-label">Laptop</label><select className="form-select form-select-lg" id="productId" disabled={loadingProducts || products.length === 0} {...register("productId")}><option value="">{loadingProducts ? "Loading products..." : products.length === 0 ? "No products available" : "Select a laptop"}</option>{products.map((product) => <option key={product._id} value={product._id}>{product.laptopName} · {product.price} PKR</option>)}</select>{errors.productId && <span className="text-danger">{errors.productId.message}</span>}</div>
          <div className="mb-3"><label htmlFor="fullName" className="form-label">Full name</label><input type="text" className="form-control form-control-lg" id="fullName" placeholder="Your full name" {...register("fullName")} />{errors.fullName && <span className="text-danger">{errors.fullName.message}</span>}</div>
          <div className="mb-3"><label htmlFor="phoneNumber" className="form-label">Phone number</label><input type="tel" className="form-control form-control-lg" id="phoneNumber" placeholder="+92 3XX XXXXXXX" {...register("phoneNumber")} />{errors.phoneNumber && <span className="text-danger">{errors.phoneNumber.message}</span>}</div>
          <div className="mb-4"><label htmlFor="deliveryAddress" className="form-label">Delivery address</label><textarea className="form-control form-control-lg" id="deliveryAddress" rows="4" placeholder="City and address" {...register("deliveryAddress")}></textarea>{errors.deliveryAddress && <span className="text-danger">{errors.deliveryAddress.message}</span>}</div>
          <button type="submit" className="btn btn-primary btn-lg w-100">Place Order</button>
        </form>
      </div></div>
    </div></div></div>
  );
}

export default CustomerAddOrder;
