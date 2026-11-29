import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { deleteOrder } from "../service/api";

const orderSchema = z.object({
  orderNumber: z.string().regex(/^ORD-\d{4}$/, "Enter a valid order number like ORD-8492"),
  reason: z.string().min(5, "Reason must be at least 5 characters").max(50, "Reason must be at most 50 characters"),
});

function CustomerDeleteOrder() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(orderSchema) });
  
  async function myFormSubmissionFunction(data) {
    try {
      const response = await deleteOrder(data);
      alert(response.data.message || "Order cancelled successfully");
    } catch (error) {
      alert(error.response?.data?.error?.message || "Order cancellation failed");
    }
  }

  return (
    <div className="container py-5"><div className="row justify-content-center"><div className="col-12 col-sm-10 col-md-8 col-lg-6">
      <div className="card shadow-sm border-0 rounded-4"><div className="card-body p-4 p-md-5">
        <h2 className="text-center fw-bold mb-4">Cancel Order</h2>
        <form onSubmit={handleSubmit(myFormSubmissionFunction)}>
          <div className="mb-3"><label htmlFor="orderNumber" className="form-label">Order number</label><input type="text" className="form-control form-control-lg" id="orderNumber" placeholder="e.g. ORD-8492" {...register("orderNumber")} />{errors.orderNumber && <span className="text-danger">{errors.orderNumber.message}</span>}</div>
          <div className="mb-4"><label htmlFor="reason" className="form-label">Reason</label><input type="text" className="form-control form-control-lg" id="reason" placeholder="Why are you cancelling?" {...register("reason")} />{errors.reason && <span className="text-danger">{errors.reason.message}</span>}</div>
          <button type="submit" className="btn btn-danger btn-lg w-100">Cancel Order</button>
        </form>
      </div></div>
    </div></div></div>
  );
}

export default CustomerDeleteOrder;
