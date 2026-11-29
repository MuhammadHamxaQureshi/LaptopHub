import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { deleteProduct, getAdminProducts } from "../service/api";

const productSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  reason: z
    .string()
    .min(5, "Reason must be at least 5 characters")
    .max(50, "Reason must be at most 50 characters"),
});

function AdminDeleteProduct() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
  });

  useEffect(() => {
    getAdminProducts()
      .then((response) => setProducts(response.data))
      .catch((error) => setProductsError(error.response?.data?.error?.message || "Could not load products"))
      .finally(() => setLoadingProducts(false));
  }, []);

  async function myFormSubmissionFunction(data) {
    try {
      const response = await deleteProduct(data);
      alert(response.data.message || "Product deleted successfully");
    } catch (error) {
      alert(error.response?.data?.error?.message || "Product delete failed");
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6">
          <div className="card shadow-sm border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center fw-bold mb-4">
                Delete Product
              </h2>
              {productsError && <div className="alert alert-danger" role="alert">{productsError}</div>}

              <form onSubmit={handleSubmit(myFormSubmissionFunction)}>
                <div className="mb-3">
                  <label htmlFor="productId" className="form-label">
                    Product
                  </label>
                  <select
                    className="form-select form-select-lg"
                    id="productId"
                    disabled={loadingProducts || products.length === 0}
                    {...register("productId")}
                  >
                    <option value="">{loadingProducts ? "Loading products..." : products.length === 0 ? "No products available" : "Select a product"}</option>
                    {products.map((product) => (
                      <option key={product._id} value={product._id}>
                        {product.laptopName} · {product._id.slice(-6)}
                      </option>
                    ))}
                  </select>
                  {errors.productId && (
                    <span className="text-danger">
                      {errors.productId.message}
                    </span>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="reason" className="form-label">
                    Reason
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    id="reason"
                    placeholder="Why should it be removed?"
                    {...register("reason")}
                  />
                  {errors.reason && (
                    <span className="text-danger">
                      {errors.reason.message}
                    </span>
                  )}
                </div>

                <button type="submit" className="btn btn-danger btn-lg w-100">
                  Delete Product
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDeleteProduct;
