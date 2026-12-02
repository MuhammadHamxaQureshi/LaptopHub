import './App.css'
import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { getProducts } from './service/api'
import { useAuth } from './context/useAuth'

// =========================================================================
// LAPTOPHUB - LAB TASK 2 (14 FORMS & LANDING PAGE)
// VIVA CHECKING: Jo form check karwani ho, sirf uski line uncomment karein!
// =========================================================================

// --- 1. Authentication & Account Forms (2 Forms) ---
import Registration from './pages/Registration'
import Login from './pages/Login'

// --- 2. Admin Stakeholder Forms (4 Forms) ---
import AdminAddProduct from './pages/AdminAddProduct'
import AdminDeleteProduct from './pages/AdminDeleteProduct'
import AdminUpdateProduct from './pages/AdminUpdateProduct'
import AdminViewProducts from './pages/AdminViewProducts'

// --- 3. Shop Owner Stakeholder Forms (4 Forms) ---
import ShopOwnerAddProduct from './pages/ShopOwnerAddProduct'
import ShopOwnerDeleteProduct from './pages/ShopOwnerDeleteProduct'
import ShopOwnerUpdateProduct from './pages/ShopOwnerUpdateProduct'
import ShopOwnerViewProducts from './pages/ShopOwnerViewProducts'

// --- 4. Customer Stakeholder Forms (4 Forms) ---
import CustomerViewProducts from './pages/CustomerViewProducts'
import CustomerAddOrder from './pages/CustomerAddOrder'
import CustomerDeleteOrder from './pages/CustomerDeleteOrder'
import CustomerUpdateProfile from './pages/CustomerUpdateProfile'

function LandingPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getProducts()
      .then((response) => setProducts(response.data))
      .catch((requestError) => {
        setError(requestError.response?.data || 'Unable to load products.')
      })
      .finally(() => setLoading(false))
  }, [])

  const prices = products
    .map((product) => Number(product.price))
    .filter(Number.isFinite)
  const startingPrice = prices.length ? Math.min(...prices) : null

  return (
    <div>
      <section className="landing-hero" id="home">
        <div className="container py-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="hero-tag">
                <i className="bi bi-patch-check-fill me-1"></i> VERIFIED SECOND-HAND LAPTOPS
              </span>
              <h1 className="hero-title mb-3">
                Find your perfect <span>laptop</span> for less.
              </h1>
              <p className="hero-subtitle mb-4">
                Reliable second-hand laptops, thoroughly inspected and tested with 30-day replacement warranty for students, developers & professionals.
              </p>
              
              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link to="/customer/products" className="btn btn-primary btn-lg px-4 shadow-sm">
                  <i className="bi bi-laptop me-2"></i>Explore Laptops
                </Link>
              </div>

              <div className="row g-3 pt-3 border-top">
                <div className="col-4">
                  <h4 className="fw-bold text-dark mb-0">500+</h4>
                  <small className="text-muted">Laptops Sold</small>
                </div>
                <div className="col-4">
                  <h4 className="fw-bold text-dark mb-0">4.9 ★</h4>
                  <small className="text-muted">Happy Users</small>
                </div>
                <div className="col-4">
                  <h4 className="fw-bold text-dark mb-0">30 Days</h4>
                  <small className="text-muted">Warranty</small>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              {loading && <p className="text-center py-5">Loading products...</p>}
              {error && <div className="alert alert-danger" role="alert">{error}</div>}
              {!loading && !error && products.length === 0 && (
                <p className="text-center py-5">No products found in the database.</p>
              )}
              {!loading && !error && products.length > 0 && (
              <div id="laptopHeroCarousel" className="carousel slide hero-img-box" data-bs-ride="carousel">
                <div className="carousel-indicators">
                  {products.map((product, index) => (
                    <button
                      key={product._id}
                      type="button"
                      data-bs-target="#laptopHeroCarousel"
                      data-bs-slide-to={index}
                      className={index === 0 ? 'active' : ''}
                      aria-current={index === 0 ? 'true' : undefined}
                      aria-label={`Slide ${index + 1}`}
                    ></button>
                  ))}
                </div>
                <div className="carousel-inner rounded-4 shadow">
                  {products.map((product, index) => (
                    <div className={`carousel-item${index === 0 ? ' active' : ''}`} key={product._id}>
                      {product.image ? (
                        <img src={product.image} alt={product.laptopName} className="img-fluid" />
                      ) : (
                        <div className="bg-light d-flex flex-column align-items-center justify-content-center" style={{ height: '380px' }}>
                          <i className="bi bi-laptop display-1 text-primary"></i>
                          <h4 className="mt-3">{product.laptopName}</h4>
                        </div>
                      )}
                      <div className="carousel-caption d-none d-md-block text-start">
                        {product.status && <span className="badge bg-primary">{product.status}</span>}
                        <h5 className="fw-bold">{product.laptopName}</h5>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="carousel-control-prev" type="button" data-bs-target="#laptopHeroCarousel" data-bs-slide="prev">
                  <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                  <span className="visually-hidden">Previous</span>
                </button>
                <button className="carousel-control-next" type="button" data-bs-target="#laptopHeroCarousel" data-bs-slide="next">
                  <span className="carousel-control-next-icon" aria-hidden="true"></span>
                  <span className="visually-hidden">Next</span>
                </button>
                <div className="hero-badge-float">
                  {startingPrice !== null && (
                    <>
                      <span className="badge bg-primary mb-1">BEST PRICE</span>
                      <div className="text-muted small">Starting from</div>
                      <h4 className="text-primary fw-bold mb-0">₨{startingPrice.toLocaleString()}</h4>
                    </>
                  )}
                </div>
              </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-5" id="laptops">
        <div className="container py-3">
          <div className="section-heading mb-4">
            <span className="text-primary fw-bold small text-uppercase">Verified Inventory</span>
            <h2 className="fw-bold mt-1 mb-0">Popular Laptops in Stock</h2>
          </div>

          <div className="row g-4">
            {!loading && !error && products.map((product) => (
              <div className="col-md-4" key={product._id}>
                <div className="product-card-preview shadow-sm h-100 d-flex flex-column justify-content-between">
                  <div>
                    {product.image ? (
                      <img src={product.image} alt={product.laptopName} />
                    ) : (
                      <div className="d-flex align-items-center justify-content-center bg-light" style={{ height: '190px' }}>
                        <i className="bi bi-laptop display-4 text-primary"></i>
                      </div>
                    )}
                    <div className="p-3">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        {product.shopName && <span className="badge bg-light text-dark border">{product.shopName}</span>}
                        {product.status && <span className="badge bg-success-subtle text-success">{product.status}</span>}
                      </div>
                      <h5 className="fw-bold mt-2 mb-1">{product.laptopName}</h5>
                      {product.location && (
                        <p className="text-muted small mb-2"><i className="bi bi-geo-alt me-1 text-danger"></i>{product.location}</p>
                      )}
                      {product.condition && <p className="small text-secondary mb-3">Condition: {product.condition}</p>}
                      {(product.quantity ?? product.stock) !== undefined && (
                        <p className="small text-secondary mb-3">Quantity: {product.quantity ?? product.stock}</p>
                      )}
                    </div>
                  </div>
                  <div className="p-3 pt-0 d-flex justify-content-between align-items-center border-top bg-light-subtle">
                    <span className="fw-bold text-primary fs-5">₨{Number(product.price).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="landing-footer bg-dark text-white py-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-6">
              <h5 className="fw-bold">
                <i className="bi bi-laptop me-2"></i>LaptopHub
              </h5>
              <p className="text-white-50 mb-0">
                Reliable second-hand laptops for students, developers and professionals.
              </p>
            </div>
            <div className="col-md-3">
              <h6 className="fw-bold">Quick Links</h6>
              <Link className="footer-link" to="/customer/products">Browse Laptops</Link>
              <Link className="footer-link" to="/register">Create Account</Link>
            </div>
            <div className="col-md-3">
              <h6 className="fw-bold">Contact</h6>
              <p className="text-white-50 mb-1"><i className="bi bi-geo-alt me-2"></i>Abbottabad</p>
              <p className="text-white-50 mb-0"><i className="bi bi-phone me-2"></i>+92 300 1234567</p>
            </div>
          </div>
          <hr className="border-secondary my-4" />
          <p className="text-white-50 small mb-0 text-center">
            © 2026 LaptopHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.accountType)) {
    return <Navigate to="/" replace />
  }

  return children
}

function App() {
  return (
    <div className="form-page-wrapper">
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/add-product" element={<ProtectedRoute allowedRoles={['Admin']}><AdminAddProduct /></ProtectedRoute>} />
        <Route path="/admin/delete-product" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDeleteProduct /></ProtectedRoute>} />
        <Route path="/admin/update-product" element={<ProtectedRoute allowedRoles={['Admin']}><AdminUpdateProduct /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute allowedRoles={['Admin']}><AdminViewProducts /></ProtectedRoute>} />
        <Route path="/shop-owner/add-product" element={<ProtectedRoute allowedRoles={['Shop Owner']}><ShopOwnerAddProduct /></ProtectedRoute>} />
        <Route path="/shop-owner/delete-product" element={<ProtectedRoute allowedRoles={['Shop Owner']}><ShopOwnerDeleteProduct /></ProtectedRoute>} />
        <Route path="/shop-owner/update-product" element={<ProtectedRoute allowedRoles={['Shop Owner']}><ShopOwnerUpdateProduct /></ProtectedRoute>} />
        <Route path="/shop-owner/products" element={<ProtectedRoute allowedRoles={['Shop Owner']}><ShopOwnerViewProducts /></ProtectedRoute>} />
        <Route path="/customer/products" element={<CustomerViewProducts />} />
        <Route path="/customer/add-order" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerAddOrder /></ProtectedRoute>} />
        <Route path="/customer/delete-order" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerDeleteOrder /></ProtectedRoute>} />
        <Route path="/customer/profile" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerUpdateProfile /></ProtectedRoute>} />
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </div>
  )
}

const navLinkClass = ({ isActive }) =>
  `dropdown-item${isActive ? ' active' : ''}`

function Navbar() {
  const { user, logout, sessionExpired } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar navbar-expand-lg bg-dark navbar-dark rounded shadow-sm mb-4">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-laptop me-2"></i>LaptopHub
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">Home</NavLink>
            </li>
            {!user && (
              <>
                <NavDropdown title="Authentication">
                  <NavLink className={navLinkClass} to="/register">Register</NavLink>
                  <NavLink className={navLinkClass} to="/login">Login</NavLink>
                </NavDropdown>
                <li className="nav-item"><NavLink className="nav-link" to="/customer/products">Browse Products</NavLink></li>
              </>
            )}
            {user?.accountType === 'Admin' && (
              <NavDropdown title="Admin">
                <NavLink className={navLinkClass} to="/admin/products">View Products</NavLink>
                <NavLink className={navLinkClass} to="/admin/add-product">Add Product</NavLink>
                <NavLink className={navLinkClass} to="/admin/update-product">Update Product</NavLink>
                <NavLink className={navLinkClass} to="/admin/delete-product">Delete Product</NavLink>
              </NavDropdown>
            )}
            {user?.accountType === 'Shop Owner' && (
              <NavDropdown title="Shop Owner">
                <NavLink className={navLinkClass} to="/shop-owner/products">View Products</NavLink>
                <NavLink className={navLinkClass} to="/shop-owner/add-product">Add Product</NavLink>
                <NavLink className={navLinkClass} to="/shop-owner/update-product">Update Product</NavLink>
                <NavLink className={navLinkClass} to="/shop-owner/delete-product">Delete Product</NavLink>
              </NavDropdown>
            )}
            {user?.accountType === 'Customer' && (
              <NavDropdown title="Customer">
                <NavLink className={navLinkClass} to="/customer/products">View Products</NavLink>
                <NavLink className={navLinkClass} to="/customer/add-order">Add Order</NavLink>
                <NavLink className={navLinkClass} to="/customer/delete-order">Delete Order</NavLink>
                <NavLink className={navLinkClass} to="/customer/profile">Update Profile</NavLink>
              </NavDropdown>
            )}
            {user && (
              <>
                <li className="nav-item"><span className="nav-link">{user.fullName}</span></li>
                <li className="nav-item"><button type="button" className="nav-link btn btn-link" onClick={handleLogout}>Logout</button></li>
              </>
            )}
          </ul>
        </div>
      </div>
      {sessionExpired && <div className="alert alert-warning position-absolute top-100 end-0 mt-2">Session expired. Please log in again.</div>}
    </nav>
  )
}

function NavDropdown({ title, children }) {
  return (
    <li className="nav-item dropdown">
      <button
        className="nav-link dropdown-toggle btn btn-link"
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        {title}
      </button>
      <ul className="dropdown-menu dropdown-menu-end">{children}</ul>
    </li>
  )
}

export default App
