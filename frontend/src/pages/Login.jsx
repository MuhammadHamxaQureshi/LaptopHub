import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

function Login() {
  const { login, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });
  async function myFormSubmissionFunction(data) {
    try {
      const user = await login(data);
      const destination = user.accountType === "Admin"
        ? "/admin/products"
        : user.accountType === "Shop Owner"
          ? "/shop-owner/products"
          : "/customer/products";
      navigate(location.state?.from?.pathname || destination, { replace: true });
    } catch (error) {
      alert(error.response?.data?.error?.message || "Login failed");
    }
  }

  return (
    <div className="container py-5"><div className="row justify-content-center"><div className="col-12 col-sm-10 col-md-8 col-lg-6">
      <div className="card shadow-sm border-0 rounded-4"><div className="card-body p-4 p-md-5">
        <h2 className="text-center fw-bold mb-4">Login</h2>
        {sessionExpired && <div className="alert alert-warning">Session expired. Please log in again.</div>}
        <form onSubmit={handleSubmit(myFormSubmissionFunction)}>
          <div className="mb-3"><label htmlFor="email" className="form-label">Email</label><input type="email" className="form-control form-control-lg" id="email" placeholder="name@example.com" {...register("email")} />{errors.email && <span className="text-danger">{errors.email.message}</span>}</div>
          <div className="mb-3"><label htmlFor="password" className="form-label">Password</label><input type="password" className="form-control form-control-lg" id="password" placeholder="Enter password" {...register("password")} />{errors.password && <span className="text-danger">{errors.password.message}</span>}</div>
          <button type="submit" className="btn btn-primary btn-lg w-100">Login</button>
        </form>
      </div></div>
    </div></div></div>
  );
}

export default Login;
