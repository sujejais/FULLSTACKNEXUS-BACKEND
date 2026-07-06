# Backend API Summary

## Authentication APIs

| Method | Endpoint | Auth | Description |
|----------|----------|----------|----------|
| POST | /api/auth/register | Public | Register a new user |
| POST | /api/auth/login | Public | Authenticate a user and return JWT + refresh token |
| POST | /api/auth/refresh | Public | Exchange refresh token for new access token |
| DELETE | /api/auth/delete-account | Protected | Delete authenticated user's account |

## Profile APIs

| Method | Endpoint | Auth | Description |
|----------|----------|----------|----------|
| GET | /api/profile/ | Protected | Get authenticated user's profile |
| PUT | /api/profile/ | Protected | Update authenticated user's profile (supports image upload) |

## Other APIs

| Method | Endpoint | Auth | Description |
|----------|----------|----------|----------|
| POST | /api/ai/generate | Public | Generate text from AI (OpenRouter) |
| POST | /api/payment/create-order | Public | Create a Razorpay order (returns order object) |
| POST | /api/payment/verify | Public | Verify Razorpay payment and persist record |
| POST | /api/notification/register-token | Public | Register device FCM token (no DB persistence in code) |
| POST | /api/notification/send | Public | Send push notification via Firebase Admin SDK |

# Detailed API Documentation

## API 1

Module: Authentication
Endpoint: /api/auth/register
Method: POST
Authentication: Public
Description: Register a new user in MongoDB and mirror a user doc to Firestore.

Request Information
- Path Parameters: none
- Query Parameters: none
- Request Body Schema (application/json):
  - email: string (required, valid email)
  - password: string (required, min length 6)
  - name: string (optional)
  - phone: string (optional)
  - profileImage: string (optional)
- Validation Rules:
  - `email` must be a valid email
  - `password` minimum 6 characters

Response Information
- Success Response Example (200):
  {
    "message": "Registration successful",
    "user": { "id": "64b0...", "email": "user@example.com", "name": "Alice" }
  }
- Error Response Example (400 if existing user):
  {
    "message": "User already exists"
  }
- HTTP Status Codes: 200 (success), 400 (validation/existing user), 500 (server error)

Business Logic
- Database operations:
  - MongoDB: `User.create(...)` — collection: `users`
  - If created, writes to Firestore: `db.collection('users').doc(user._id.toString()).set({...})`
- Firebase usage: Firestore `db` sync of user doc
- Cloudinary: not used here
- External service integrations: Firestore via Firebase Admin SDK

Testing Information (cURL)

curl --location 'http://localhost:5000/api/auth/register' \
--header 'Content-Type: application/json' \
--data-raw '{
  "email": "test@example.com",
  "password": "password123",
  "name": "Test User",
  "phone": "1234567890"
}'

Sample Test Data
- Sample request body:
  {
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "1234567890"
  }
- Expected response: Registration success JSON shown above.

---

## API 2

Module: Authentication
Endpoint: /api/auth/login
Method: POST
Authentication: Public
Description: Authenticate user, return access JWT (expires 15m) and refresh token (7d).

Request Information
- Body (application/json):
  - email: string (required, valid email)
  - password: string (required)
- Validation: `email` must be email; `password` required

Response Information
- Success (200):
  {
    "user": { "id":"64b0...", "email":"test@example.com", "name":"Test User" },
    "token": "<JWT_ACCESS>",
    "refreshToken": "<JWT_REFRESH>"
  }
- Error (401 for incorrect password):
  { "message": "Incorrect password" }
- Error (404 if user not found):
  { "message": "User does not exist" }
- HTTP Status Codes: 200, 401, 404, 500

Business Logic
- MongoDB: `User.findOne({ email })`
- JWT: `jwt.sign({ userId }, process.env.JWT_SECRET)` and refresh token with JWT_REFRESH_SECRET

Testing Information (cURL)

curl --location 'http://localhost:5000/api/auth/login' \
--header 'Content-Type: application/json' \
--data-raw '{
  "email": "test@example.com",
  "password": "password123"
}'

Sample Test Data
- Request: shown above
- Expected response: user object + token fields

---

## API 3

Module: Authentication
Endpoint: /api/auth/refresh
Method: POST
Authentication: Public
Description: Accepts a `refreshToken` and returns a new access token.

Request Information
- Body:
  - refreshToken: string (required)

Response Information
- Success (200):
  { "token": "<NEW_ACCESS_TOKEN>" }
- Error (401 invalid/missing refresh token):
  { "message": "Refresh token required" } or { "message": "Invalid refresh token" }
- HTTP Status Codes: 200, 401

Business Logic
- Verifies refresh token via `jwt.verify(..., JWT_REFRESH_SECRET)` and issues a new `JWT_SECRET` token

Testing Information (cURL)

curl --location 'http://localhost:5000/api/auth/refresh' \
--header 'Content-Type: application/json' \
--data-raw '{
  "refreshToken": "<JWT_REFRESH_TOKEN>"
}'

Sample Test Data
- Request:
  { "refreshToken": "<JWT_REFRESH_TOKEN>" }
- Expected response: new access token

---

## API 4

Module: Authentication
Endpoint: /api/auth/delete-account
Method: DELETE
Authentication: Protected
Description: Deletes authenticated user's MongoDB document, removes Firestore doc, and deletes Firebase Auth user if firebaseUid stored.

Request Information
- Headers:
  - Authorization: Bearer <JWT_ACCESS>
- Path/Query: none
- Body: none

Response Information
- Success (200):
  { "success": true, "message": "Account deleted successfully" }
- Error (404 if user not found):
  { "message": "User not found" }
- HTTP Status Codes: 200, 404, 401, 500

Business Logic
- Requires JWT verification via `authMiddleware` (`req.user.userId`)
- MongoDB: `User.findById()` then `User.findByIdAndDelete(...)` — `users` collection
- Firestore: checks and deletes `db.collection('users').doc(userId)`
- Firebase Auth: if `user.firebaseUid` exists, calls `admin.auth().deleteUser(firebaseUid)`

Testing Information (cURL)

curl --location 'http://localhost:5000/api/auth/delete-account' \
--header 'Authorization: Bearer <JWT_TOKEN>'

Sample Test Data
- Request: Authorization header only
- Expected response: success JSON above

---

## API 5

Module: Profile
Endpoint: /api/profile/ (GET)
Method: GET
Authentication: Protected
Description: Fetch authenticated user's profile from MongoDB.

Request Information
- Headers:
  - Authorization: Bearer <JWT_TOKEN>
- Path/Query: none
- Body: none

Response Information
- Success (200): returns user object as stored in MongoDB (fields: _id, email, name, phone, profileImage, timestamps)
- 404 if not found: { "message": "User not found" }
- HTTP Status Codes: 200, 401, 404, 500

Business Logic
- MongoDB: `User.findById(req.user.userId)` — `users` collection

Testing Information (cURL)

curl --location 'http://localhost:5000/api/profile/' \
--header 'Authorization: Bearer <JWT_TOKEN>'

Sample Test Data
- Expected response: user JSON, e.g.:
  {
    "_id": "64b0...",
    "email": "test@example.com",
    "name": "Test User",
    "phone": "1234567890",
    "profileImage": "https://res.cloudinary.com/...",
    "createdAt": "...",
    "updatedAt": "..."
  }

---

## API 6

Module: Profile
Endpoint: /api/profile/ (PUT)
Method: PUT
Authentication: Protected
Description: Update name/phone and optionally upload a profile image (multipart/form-data). Image is uploaded to Cloudinary; MongoDB user doc updated and Firestore user doc merged.

Request Information
- Headers:
  - Authorization: Bearer <JWT_TOKEN>
  - Content-Type: multipart/form-data (when uploading image)
- Path/Query: none
- Request Body (form-data fields):
  - `name`: string (optional)
  - `phone`: string (optional)
  - `image`: file (optional) — uploaded as `image` field (middleware uses `upload.single('image')`)
- Validation: no express-validator rules here; file optional.

Response Information
- Success (200): returns updated user document (MongoDB)
- Error (500) on upload/db errors
- HTTP Status Codes: 200, 401, 500

Business Logic
- Auth: `authMiddleware` to obtain `req.user.userId`
- File upload: `uploadMiddleware` uses multer memoryStorage (file available at `req.file.buffer`)
- Cloudinary: `cloudinary.uploader.upload_stream({ folder: 'profiles' }, ...)` via streamifier to upload buffer; `result.secure_url` used as `profileImage`
- MongoDB: `User.findByIdAndUpdate(userId, { name, phone, profileImage }, { new: true })`
- Firestore: writes/merges user doc with updated fields: `db.collection('users').doc(updatedUser._id.toString()).set(..., { merge: true })`
- Collections used: `users` (MongoDB), Firestore `users`

Testing Information (cURL - multipart)

curl --location 'http://localhost:5000/api/profile/' \
--header 'Authorization: Bearer <JWT_TOKEN>' \
--form 'name="New Name"' \
--form 'phone="9876543210"' \
--form 'image=@/path/to/profile.jpg'

Sample Test Data
- Request (form-data): name, phone, image file
- Expected response: updated user JSON with `profileImage` pointing to Cloudinary URL

---

## API 7

Module: AI
Endpoint: /api/ai/generate
Method: POST
Authentication: Public
Description: Sends `prompt` to OpenRouter (`https://openrouter.ai/api/v1/chat/completions`) with model `meta-llama/llama-3-8b-instruct` and returns the text. Uses `OPENROUTER_API_KEY` env var.

Request Information
- Body (application/json):
  - prompt: string (required, non-empty)
- Validation: server returns 400 if `prompt` missing or blank

Response Information
- Success (200):
  {
    "success": true,
    "source": "openrouter",
    "data": "AI response text ..."
  }
- Error (400/500):
  { "message": "Prompt required" } or { "success": false, "message": "AI service error" }
- HTTP Status Codes: 200, 400, 500

Business Logic
- Does an external HTTP POST to OpenRouter via axios with Authorization Bearer `OPENROUTER_API_KEY`
- No DB writes in this controller

Testing Information (cURL)

curl --location 'http://localhost:5000/api/ai/generate' \
--header 'Content-Type: application/json' \
--data-raw '{
  "prompt": "Summarize Node.js event loop in simple terms."
}'

Sample Test Data
- Request: { "prompt": "Explain closure in JavaScript" }
- Expected response: success JSON with AI-generated text in `data`

---

## API 8

Module: Payment
Endpoint: /api/payment/create-order
Method: POST
Authentication: Public
Description: Creates a Razorpay order for given amount (in rupees) and returns Razorpay order object.

Request Information
- Body (application/json):
  - amount: number (required) — in rupees; controller multiplies by 100 to paisa

Response Information
- Success (200): returns Razorpay order object (fields per Razorpay API such as id, amount, currency, receipt, status, created_at)
- Error (500): { "message": "Order creation failed" }
- HTTP Status Codes: 200, 500

Business Logic
- Uses `razorpay.orders.create(options)` with credentials from env: `RAZORPAY_KEY`, `RAZORPAY_SECRET`

Testing Information (cURL)

curl --location 'http://localhost:5000/api/payment/create-order' \
--header 'Content-Type: application/json' \
--data-raw '{
  "amount": 299
}'

Sample Test Data
- Request: { "amount": 299 }
- Expected response: Razorpay order JSON (example includes `id`, `amount` = 29900, etc.)

---

## API 9

Module: Payment
Endpoint: /api/payment/verify
Method: POST
Authentication: Public
Description: Verifies Razorpay payment signature and stores payment record in MongoDB.

Request Information
- Body (application/json):
  - razorpay_order_id: string (required)
  - razorpay_payment_id: string (required)
  - razorpay_signature: string (required)
  - amount: number (required)
  - userId: string (required)

Response Information
- Success (200):
  {
    "success": true,
    "message": "Payment verified successfully"
  }
- Error (400 for invalid signature):
  { "success": false, "message": "Invalid signature" }
- Error (500): { "message": "Verification failed" }
- HTTP Status Codes: 200, 400, 500

Business Logic
- Verifies HMAC: expectedSignature = HMAC_SHA256(body, RAZORPAY_SECRET) where body = razorpay_order_id + '|' + razorpay_payment_id
- If valid, creates a `Payment` record in MongoDB: `Payment.create({ userId, paymentId, orderId, amount, status: 'success' })` — collection: `payments`

Testing Information (cURL)

curl --location 'http://localhost:5000/api/payment/verify' \
--header 'Content-Type: application/json' \
--data-raw '{
  "razorpay_order_id": "order_DBJOWzybf0sJbb",
  "razorpay_payment_id": "pay_DBJOWzy123abc",
  "razorpay_signature": "expected_signature_here",
  "amount": 299,
  "userId": "64b0..."
}'

Sample Test Data
- Request: shown above
- Expected response: success JSON after valid signature; otherwise invalid signature error

---

## API 10

Module: Notifications
Endpoint: /api/notification/register-token
Method: POST
Authentication: Public
Description: Receives device FCM token; controller currently logs and returns success (no DB persistence).

Request Information
- Body (application/json):
  - token: string (required)
- Response: { "success": true, "message": "Token registered successfully" }
- HTTP Status Codes: 200, 500

Business Logic
- Logs token
- No DB operations in code

Testing Information (cURL)

curl --location 'http://localhost:5000/api/notification/register-token' \
--header 'Content-Type: application/json' \
--data-raw '{
  "token": "<FCM_TOKEN>"
}'

Sample Test Data
- Request: { "token": "<FCM_TOKEN>" }
- Expected response: success JSON

---

## API 11

Module: Notifications
Endpoint: /api/notification/send
Method: POST
Authentication: Public
Description: Sends an FCM push notification via Firebase Admin SDK.

Request Information
- Body (application/json):
  - token: string (required) — target device token
  - title: string (required)
  - body: string (required)
- Response:
  - Success (200): { "success": true }
  - Error (500): { "message": "<firebase error message>" }
- HTTP Status Codes: 200, 500

Business Logic
- Uses `admin.messaging().send({ token, notification: { title, body } })` via Firebase Admin SDK (admin from `../config/firebase`)

Testing Information (cURL)

curl --location 'http://localhost:5000/api/notification/send' \
--header 'Content-Type: application/json' \
--data-raw '{
  "token": "<FCM_TOKEN>",
  "title": "Hello",
  "body": "Notification body"
}'

Sample Test Data
- Request: shown above
- Expected response: { "success": true } on successful send

---

# Notes on Authentication & Headers

- Protected endpoints require header:
  - Authorization: Bearer <JWT_ACCESS_TOKEN>
- JWT short-lived token signed with `process.env.JWT_SECRET` (expires 15m).
- Refresh flow uses `process.env.JWT_REFRESH_SECRET` (expires 7d).

# DB / External Services Summary

- MongoDB collections:
  - `users` (from `User` model)
  - `payments` (from `Payment` model)
- Firebase:
  - Firestore `users` collection is written on register and profile update: `db.collection('users').doc(userId).set(...)`
  - Firebase Auth: `admin.auth().deleteUser(firebaseUid)` used during account deletion (only if `user.firebaseUid` exists)
  - Firebase Cloud Messaging: `admin.messaging().send(...)` used to send push notifications
- Cloudinary:
  - Used in profile update to upload `image` to folder `profiles` via `cloudinary.uploader.upload_stream` and `streamifier`
- Razorpay:
  - Used for creating orders and expects env `RAZORPAY_KEY`, `RAZORPAY_SECRET`
- OpenRouter (AI):
  - Calls `https://openrouter.ai/api/v1/chat/completions` with `OPENROUTER_API_KEY` env var
  - Model used: `meta-llama/llama-3-8b-instruct`

# Validation Rules Summary

- `POST /api/auth/register`:
  - `email`: must be a valid email
  - `password`: minimum length 6
- `POST /api/auth/login`:
  - `email`: must be a valid email
  - `password`: required
- `POST /api/ai/generate`:
  - `prompt`: non-empty string (controller enforces)
- Other endpoints have minimal or no explicit express-validator rules; profile file upload uses multer memoryStorage; payment verification expects required fields in body but no express-validator.

# Files of interest (in repo)
- `backend/server.js` — route registrations
- `backend/src/routes/` — route definitions (authRoutes.js, profileRoutes.js, paymentRoutes.js, notificationRoutes.js, aiRoutes.js)
- `backend/src/controllers/` — controllers implementing logic
- `backend/src/models/` — `User.js`, `paymentModel.js`
- `backend/src/config/firebase.js` — Firebase Admin init (uses `firebase-key.json`)
- `backend/src/config/cloudinary.js` — Cloudinary config
- `backend/src/middleware/authMiddleware.js` — JWT auth
- `backend/src/middleware/uploadMiddleware.js` — multer memory storage
- `backend/src/validation/authValidation.js` — register/login validations

---

Generated on: 2026-07-06
