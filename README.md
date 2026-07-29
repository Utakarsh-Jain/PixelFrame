# 🖼️ PixelFrame — Cloud Media Hub

A production-style full-stack web application for uploading and managing images and videos using **Amazon S3**. Built for the AWS Cloud Computing assignment.

![Tech Stack](https://img.shields.io/badge/React-18-blue?logo=react)
![Tech Stack](https://img.shields.io/badge/Vite-8-purple?logo=vite)
![Tech Stack](https://img.shields.io/badge/Express-4-green?logo=express)
![Tech Stack](https://img.shields.io/badge/AWS_EC2-Compute-orange?logo=amazonaws)
![Tech Stack](https://img.shields.io/badge/AWS_IAM-Roles-orange?logo=amazonaws)
![Tech Stack](https://img.shields.io/badge/AWS_S3-SDK_v3-orange?logo=amazonaws)
![Tech Stack](https://img.shields.io/badge/AWS_CloudWatch-Logs-orange?logo=amazonaws)

---

## 📐 AWS Infrastructure Architecture

```
[ User Browser ] ──(HTTP)──> [ AWS EC2 Instance (Express API + React) ]
                                    │
                         Attached IAM Instance Profile
                         (PixelFrame-EC2-Role)
                                    │
                     ┌──────────────┴──────────────┐
                     ▼                             ▼
            [ Amazon S3 Bucket ]        [ AWS CloudWatch Logs ]
            (Media Object Storage)      (/pixelframe/backend-logs)
```

- **4-in-1 AWS Services Integration**: **EC2** + **IAM Roles** + **S3 Storage** + **CloudWatch Logs**.
- **No direct browser-to-S3 uploads** — all files go through the backend.
- **Passwordless EC2 Security** — AWS keys come from `.env` locally or EC2 IAM Instance Profile when deployed.
- **Live CloudWatch Telemetry** — Uploads, errors, and health checks stream directly to AWS CloudWatch Log Groups.
- 📖 **Full AWS Deployment Guide**: See [AWS_SETUP_GUIDE.md](file:///c:/Users/utaka/Downloads/PixelFrame/AWS_SETUP_GUIDE.md) for step-by-step AWS console deployment.

---

## 📁 Folder Structure

```
PixelFrame/
├── .env.example              # Environment variable template
├── README.md
│
├── client/                   # React + Vite frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadBox.jsx    # Drag & drop + file picker + progress bar
│   │   │   ├── Gallery.jsx      # S3 file grid with previews
│   │   │   ├── Navbar.jsx       # Top navigation bar
│   │   │   └── Footer.jsx       # Footer with tech badges
│   │   ├── pages/
│   │   │   └── Home.jsx         # Main page layout
│   │   ├── services/
│   │   │   └── api.js           # Axios HTTP client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── server/                   # Express backend
    ├── config/
    │   └── aws.js               # S3 client initialization
    ├── controllers/
    │   └── uploadController.js  # Upload + list handlers
    ├── middleware/
    │   └── uploadMiddleware.js  # Multer config + validation
    ├── routes/
    │   └── upload.js            # API routes
    ├── services/
    │   └── s3Service.js         # S3 operations (put, list)
    ├── server.js
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- An **AWS account** with an S3 bucket

### 1. Clone the repository

```bash
git clone <repo-url>
cd PixelFrame
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your AWS credentials:

```env
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=wJalrX...
AWS_REGION=us-east-1
AWS_BUCKET_NAME=my-pixelframe-bucket
PORT=5000
CLIENT_URL=http://localhost:5173
```

> ⚠️ **Important**: Your S3 bucket must have appropriate CORS and permissions configured. For public access to uploaded files, the bucket policy should allow `s3:GetObject`.

### 3. Install dependencies

**Backend:**
```bash
cd server
npm install
```

**Frontend:**
```bash
cd client
npm install
```

### 4. Start the development servers

**Backend** (runs on http://localhost:5000):
```bash
cd server
npm run dev
```

**Frontend** (runs on http://localhost:5173):
```bash
cd client
npm run dev
```

---

## 📡 API Endpoints

### `POST /upload`
Upload a file to S3.

- **Content-Type**: `multipart/form-data`
- **Body**: `file` field with the media file

**Response (200):**
```json
{
  "success": true,
  "message": "Upload successful",
  "fileName": "photo.jpg",
  "fileUrl": "https://bucket.s3.us-east-1.amazonaws.com/uploads/1706...-photo.jpg",
  "bucket": "my-pixelframe-bucket",
  "size": 1234567,
  "mimeType": "image/jpeg",
  "uploadedAt": "2024-01-30T12:00:00.000Z"
}
```

### `GET /files`
List all uploaded files from S3.

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "files": [
    {
      "fileName": "photo.jpg",
      "objectKey": "uploads/1706...-photo.jpg",
      "fileUrl": "https://...",
      "size": 1234567,
      "uploadedAt": "2024-01-30T12:00:00.000Z",
      "bucket": "my-pixelframe-bucket"
    }
  ]
}
```

### `GET /health`
Health check endpoint.

**Response (200):**
```json
{
  "success": true,
  "status": "OK",
  "timestamp": "2024-01-30T12:00:00.000Z",
  "uptime": 123.456
}
```

---

## 📤 Supported File Types

| Type   | Extensions           | Max Size |
|--------|----------------------|----------|
| Images | .jpg, .jpeg, .png, .webp | 100 MB   |
| Videos | .mp4, .mov, .avi, .mkv   | 100 MB   |

---

## 🔐 AWS Configuration

### S3 Bucket Policy (public read for uploaded objects)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/uploads/*"
    }
  ]
}
```

### S3 CORS Configuration

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

### IAM Policy (minimum permissions for the upload user)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::YOUR_BUCKET_NAME",
        "arn:aws:s3:::YOUR_BUCKET_NAME/*"
      ]
    }
  ]
}
```

---

## 🧪 How to Test Upload

1. Start both servers (backend + frontend)
2. Open http://localhost:5173 in your browser
3. Drag and drop an image/video or click "Browse"
4. Click **Upload to S3**
5. Watch the progress bar fill up
6. Verify the file appears in the gallery below
7. Check your S3 bucket in the AWS console

**API test with curl:**
```bash
curl -X POST http://localhost:5000/upload \
  -F "file=@/path/to/image.jpg"
```

```bash
curl http://localhost:5000/files
```

```bash
curl http://localhost:5000/health
```

---

## 🎨 Features

- ✅ Modern dark theme with blue-violet gradient
- ✅ Drag & drop file upload
- ✅ Real-time upload progress bar
- ✅ Toast notifications (success/error)
- ✅ File type & size validation
- ✅ Image preview thumbnails
- ✅ HTML5 video player for video files
- ✅ S3 URL display for each file
- ✅ Auto-refresh gallery after upload
- ✅ Responsive design (mobile-friendly)
- ✅ Loading spinners
- ✅ Error handling with friendly messages

---

## 🛡️ Error Handling

| Scenario              | Response                                      |
|-----------------------|-----------------------------------------------|
| Invalid file type     | 415 — "Invalid file type. Allowed: ..."      |
| File too large        | 413 — "File too large. Maximum 100 MB."      |
| No file provided      | 400 — "No file provided."                    |
| AWS upload failure    | 500 — "Failed to upload file to S3."         |
| Network failure       | Toast error with retry guidance              |

---

## 📜 License

This project is for educational purposes (AWS Cloud Computing assignment).
