# LaptopHub Authentication Guide

## 1. Hashing, authentication aur authorization

- **Hashing:** Password ko bcrypt se one-way format mein badla jata hai. Database mein asal password save nahi hota. Login ke waqt bcrypt submitted password ko saved hash se compare karta hai.
- **Authentication:** System verify karta hai ke request kis user ki hai. LaptopHub mein login ke baad backend 15-minute access JWT deta hai.
- **Authorization:** Authentication ke baad role check hota hai. Misal ke taur par Admin product approve kar sakta hai, jabke Shop Owner sirf apne products update kar sakta hai.
- **JWT:** Signed token mein user ID (`sub`) aur role claim hota hai. Har protected request mein frontend `Authorization: Bearer <token>` bhejta hai. Backend signature aur expiry verify karke user ko database se dobara load karta hai.

Is project mein **refresh token, cookie, localStorage ya sessionStorage nahi hai**. Token sirf JavaScript memory mein rehta hai. Page reload ya 15-minute expiry ke baad user ko dobara login karna hota hai. Logout client memory clear karta hai; pehle issue hua token apni expiry tak cryptographically valid reh sakta hai.

## 2. Registration aur login flow

1. Registration sirf `Customer` aur `Shop Owner` account types allow karti hai.
2. Backend email trim/lowercase karta hai, duplicate check karta hai aur password ko bcrypt cost 12 se hash karta hai.
3. Admin public registration se nahi ban sakta.
4. Login email se account dhoondta hai, bcrypt password compare karta hai aur role MongoDB se leta hai—frontend ke bheje role par bharosa nahi hota.
5. Login successful ho to backend 15-minute HS256 access JWT aur password se sanitized user details bhejta hai.
6. React AuthContext token ko memory mein rakhta hai; Axios request interceptor protected calls mein Bearer token lagata hai.
7. Backend middleware token verify karta hai, user ko MongoDB se load karta hai, phir authorization middleware current database role check karta hai.

## 3. Role aur ownership checks

- Admin routes sirf `Admin` role accept karte hain.
- Shop Owner ke product query, update aur delete mein authenticated user ka ID MongoDB filter ka hissa hai.
- Public product browsing sirf `Approved` products dikhati hai.
- Customer order sirf approved product ke database ID par banta hai aur authenticated customer se associate hota hai.
- Order cancellation mein customer ID filter hota hai, is liye doosre customer ka order cancel nahi hota.
- Profile read/update sirf JWT se verified user ID ke zariye hota hai. Email, password aur account type profile update mein accept nahi hote.
- Frontend protected routes/navigation UX ke liye hain; asli security backend middleware enforce karta hai.

## 4. Environment setup

`backend/.env.example` ko `backend/.env` ke naam se copy karke values apne local environment mein set karein:

```env
PORT=3000
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

`JWT_SECRET` kam az kam 32 bytes ka random secret hona chahiye. `.env` Git mein ignored hai; asli values GitHub par commit na karein.

**Zaroori:** purane source code mein MongoDB connection credential maujood tha. MongoDB Atlas mein us database user ka password rotate karein, phir naya connection string sirf local `backend/.env` mein rakhein. Main Atlas settings ya database records modify nahi karta.

## 5. Project run karna

Do terminals kholein.

Backend:

```powershell
cd D:\Desktop\my-react-app\backend
npm install
npm start
```

Frontend:

```powershell
cd D:\Desktop\my-react-app\frontend
npm install
npm run dev
```

Frontend URL `http://localhost:5173`; backend port default `3000` hai. Frontend API base URL ko zaroorat par `VITE_API_BASE_URL` se override kiya ja sakta hai.

## 6. Admin account securely banana

Public registration mein Admin role nahi hai. Backend folder mein:

```powershell
cd D:\Desktop\my-react-app\backend
npm run create:admin
```

Email normal prompt mein maanga jayega. Password aur confirmation terminal mein hidden type honge. Script password print/log nahi karti; koi default password hard-coded nahi.

### Admin password bhool gaye hon

Purana password recover nahi hota. Existing Admin account ka password reset karne ke liye backend folder mein yeh command chalayein:

```powershell
npm run reset:admin-password
```

Wohi Admin email enter karein, phir naya password aur confirmation hidden prompts par type karein. Password database mein bcrypt hash ki shakal mein save hota hai aur terminal par print nahi hota. Is command se doosre account ka password reset nahi kiya ja sakta.

## 7. Legacy records aur migration ehtiyaat

Application startup **koi legacy migration nahi chalata**. Database wipe nahi hota, aur kisi product/order ko shop name ya guess ke zariye owner assign nahi hota.

Pehle Atlas backup lein. User password status ka read-only dry-run:

```powershell
npm run inspect:legacy-data
```

Yeh sirf counts print karta hai, password/email values nahi. Plain-text legacy passwords ko bcrypt mein badalna alag, explicit operation hai:

```powershell
node scripts/migrateLegacyUsers.js --apply-password-hash --confirm-backup
```

Yeh existing bcrypt hashes ko dobara hash nahi karta. 72 UTF-8 bytes se lambi ya invalid passwords skip hoti hain. Duplicate normalized email groups report hote hain; unko manually resolve karein. Password migration apply karne se pehle dry-run aur backup zaroor karein.

Legacy products/orders ke liye explicit ID mappings banayein. Example structure `backend/scripts/legacy-ownership-mapping.example.json` mein hai. Copy karke apni mapping JSON file banayein:

```json
{
  "products": [
    { "productId": "PRODUCT_OBJECT_ID", "ownerId": "SHOP_OWNER_USER_OBJECT_ID" }
  ],
  "orders": [
    {
      "orderId": "ORDER_OBJECT_ID",
      "customerId": "CUSTOMER_USER_OBJECT_ID",
      "productId": "PRODUCT_OBJECT_ID"
    }
  ]
}
```

Pehle dry-run:

```powershell
node scripts/mapLegacyOwnership.js --dry-run my-mappings.json
```

Sirf verified IDs aur backup ke baad explicit apply:

```powershell
node scripts/mapLegacyOwnership.js --apply my-mappings.json --confirm-backup
```

Yeh scripts maine run nahi ki. Ownerless legacy products Shop Owner account ko visible/editable nahi honge jab tak unki mapping explicit apply na ho. Admin unhein manage kar sakta hai.

## 8. Postman se test

Base URL: `http://localhost:3000`

### Register Customer / Shop Owner

`POST /auth/register`, JSON body:

```json
{
  "fullName": "Test Customer",
  "email": "customer@example.com",
  "password": "ChangeThisPassword123",
  "accountType": "Customer"
}
```

`accountType` ko `Shop Owner` bhi set kiya ja sakta hai. `Admin` registration ko `400` milna chahiye.

### Login

`POST /auth/login`, JSON body:

```json
{
  "email": "customer@example.com",
  "password": "ChangeThisPassword123"
}
```

Response ke `data.accessToken` ko Postman **Authorization → Bearer Token** field mein set karein. Token ko share ya log na karein.

### Public products

`GET /products` — sirf approved products.

### Protected requests

- `GET /products/admin` — Admin only
- `GET /products/mine` — Shop Owner ke apne products
- `POST /products/add` — Admin ya Shop Owner; multipart image optional
- `POST /products/update` aur `/products/delete` — role/ownership enforced
- `POST /orders/place`, `GET /orders/mine`, `POST /orders/cancel` — Customer only
- `GET /profile`, `POST /profile/update` — authenticated user ka apna profile

Postman mein in protected calls ke liye wohi Bearer access token lagayein. Expired token par `401` aata hai; refresh endpoint maujood nahi.

## 9. Created/updated files

Backend additions:

- `middleware/authMiddleware.js`
- `middleware/authorizeMiddleware.js`
- `middleware/rateLimits.js`
- `utils/tokens.js`
- `scripts/createAdmin.js`
- `scripts/migrateLegacyUsers.js`
- `scripts/mapLegacyOwnership.js`
- `scripts/resetAdminPassword.js`
- `scripts/setup-env.ps1`
- `scripts/legacy-ownership-mapping.example.json`
- `test/auth.test.js`
- `.env.example`

Frontend additions:

- `context/AuthContext.jsx`
- `context/authContext.js`
- `context/useAuth.js`
- `components/ProtectedRoute.jsx`

Guide:

- `AUTH_IMPLEMENTATION_GUIDE.md`

Backend changes:

- `connection.js`
- `models/User.js`
- `models/Product.js`
- `models/Order.js`
- `controllers/authController.js`
- `controllers/productController.js`
- `controllers/orderController.js`
- `controllers/profileController.js`
- `routes/authRoutes.js`
- `routes/productRoutes.js`
- `routes/orderRoutes.js`
- `routes/profileRoutes.js`
- `package.json` and `package-lock.json`
- `.gitignore` (repository root)

Frontend changes:

- `main.jsx`, `App.jsx`, `service/api.js`
- Login, Registration, product management, order and profile pages

## 10. Verification notes

Backend automated tests `npm test` se chalte hain; frontend checks `npm run build` aur `npm run lint` se. Automated tests isolated in-memory stubs use karte hain; woh Atlas records ko access ya mutate nahi karte. Legacy migration scripts manual hain aur startup se separate hain.
