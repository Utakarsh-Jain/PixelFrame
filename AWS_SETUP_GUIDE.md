# ☁️ PixelFrame — AWS Infrastructure & Deployment Guide

This guide explains how to deploy PixelFrame on AWS by integrating **IAM, S3, EC2, and CloudWatch**.

---

## 🏗️ Architecture Diagram

```
[ User Browser ]
       │
       ▼ (HTTP GET/POST :5173 / :5000)
┌─────────────────────────────────────────────────────────────┐
│                       AWS EC2 Instance                      │
│                                                             │
│   ┌──────────────────────┐    ┌─────────────────────────┐   │
│   │ React Frontend (Vite)│    │ Express Backend API     │   │
│   └──────────────────────┘    └────────────┬────────────┘   │
│                                            │                │
│                 Attached IAM Instance Profile               │
│                 (PixelFrame-EC2-Role)                       │
└────────────────────────────────────────────┼────────────────┘
                                             │
                       ┌─────────────────────┴─────────────────────┐
                       ▼                                           ▼
             ┌──────────────────┐                        ┌──────────────────┐
             │  Amazon S3       │                        │  Amazon          │
             │  Media Bucket    │                        │  CloudWatch Logs │
             │  (Object Storage)│                        │  (/pixelframe/)  │
             └──────────────────┘                        └──────────────────┘
```

---

## 1️⃣ Step 1: IAM Role Creation (`PixelFrame-EC2-Role`)

Instead of hardcoding AWS keys inside EC2, create an IAM Role so EC2 automatically gets temporary security credentials.

1. Open **AWS Management Console** → **IAM** → **Roles** → **Create Role**.
2. Select **AWS Service** → **EC2**.
3. Attach the following policies:
   - `AmazonS3FullAccess` (or custom S3 PutObject/ListBucket policy)
   - `CloudWatchLogsFullAccess`
4. Name the role: **`PixelFrame-EC2-Role`**.
5. Click **Create Role**.

---

## 2️⃣ Step 2: Amazon S3 Bucket Configuration

1. Go to **AWS S3 Console** → **Create bucket**.
2. Name: `pixelframe-media-storage-[your-name]`.
3. Region: `us-east-1` (or your preferred region).
4. **CORS Configuration**:
   Go to **Permissions** tab → **Cross-origin resource sharing (CORS)** and paste:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "HEAD"],
       "AllowedOrigins": ["*"],
       "ExposeHeaders": []
     }
   ]
   ```
5. **Bucket Policy** (for public media viewing):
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

---

## 3️⃣ Step 3: EC2 Instance Launch & Setup

1. Go to **AWS EC2 Console** → **Launch Instance**.
2. **Name**: `PixelFrame-Server`.
3. **AMI**: Amazon Linux 2023 or Ubuntu 24.04 LTS.
4. **Instance Type**: `t2.micro` or `t3.micro` (Free Tier eligible).
5. **IAM Instance Profile**:
   - In **Advanced Details** → **IAM instance profile**, select **`PixelFrame-EC2-Role`**.
6. **Security Group**:
   - Allow **HTTP (80)**, **Custom TCP (5000)**, **Custom TCP (5173)**, and **SSH (22)**.

---

## 4️⃣ Step 4: Deploying App on EC2

SSH into your EC2 instance:

```bash
ssh -i your-key.pem ec2-user@<your-ec2-public-ip>
```

Install Node.js & Git:

```bash
sudo dnf install -y nodejs git   # Amazon Linux 2023
# OR
sudo apt update && sudo apt install -y nodejs npm git # Ubuntu
```

Clone your project & setup environment:

```bash
git clone <your-repo-url>
cd PixelFrame
```

Create `/server/.env` without AWS access keys (EC2 IAM Role handles authentication automatically!):

```env
AWS_REGION=ap-south-1
AWS_BUCKET_NAME=pixelframe-images-utakarshjain-2026
PORT=5000
NODE_ENV=production
CLIENT_URL=*
# Optional: set SERVER_URL if backend is hosted on separate domain/IP
# SERVER_URL=http://<YOUR_EC2_PUBLIC_IP>:5000
```

Install dependencies & start backend:

```bash
cd server
npm install
npm run start
```

Start frontend (in separate terminal or via PM2):

```bash
cd ../client
npm install
# Set VITE_API_URL to your EC2 Public IP or leave empty if using Vite proxy / same domain
# export VITE_API_URL=http://<YOUR_EC2_PUBLIC_IP>:5000
npm run build
npx preview --host 0.0.0.0 --port 5173
```

---

## 5️⃣ Step 5: CloudWatch Logs Monitoring

1. Open **AWS CloudWatch Console** → **Logs** → **Log groups**.
2. Find Log Group: **`/pixelframe/backend-logs`**.
3. Open Log Stream: **`express-server`**.
4. You will see real-time structured JSON logs for:
   - File uploads (`INFO: File uploaded successfully`)
   - Gallery list queries (`INFO: Retrieved X files from S3`)
   - Server health pings (`INFO: Health check pinged`)
   - Any upload or S3 errors (`ERROR: Upload failed`)

---

## Summary of AWS Services Used

| AWS Service | Function in PixelFrame |
|---|---|
| **AWS S3** | Object storage for image/video media files. |
| **AWS EC2** | Compute instance running Node.js/Express API and React client. |
| **AWS IAM** | EC2 Instance Profile (`PixelFrame-EC2-Role`) providing passwordless S3 & CloudWatch access. |
| **AWS CloudWatch** | Centralized application logging and monitoring (`/pixelframe/backend-logs`). |
