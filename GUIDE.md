# 📚 คู่มือการใช้งาน Social-Monitor

คู่มือฉบับสมบูรณ์สำหรับการติดตั้งและใช้งานระบบ Social-Monitor

---

## 📋 สารบัญ

1. [ข้อกำหนดของระบบ](#ข้อกำหนดของระบบ)
2. [การติดตั้งครั้งแรก](#การติดตั้งครั้งแรก)
3. [การรันโปรเจกต์](#การรันโปรเจกต์)
4. [คำสั่งที่ใช้บ่อย](#คำสั่งที่ใช้บ่อย)
5. [การตั้งค่า](#การตั้งค่า)
6. [การแก้ปัญหา](#การแก้ปัญหา)

---

## 🖥️ ข้อกำหนดของระบบ

ก่อนเริ่มใช้งาน ตรวจสอบว่าคุณมีโปรแกรมเหล่านี้ติดตั้งแล้ว:

- **Node.js** (เวอร์ชัน 14 ขึ้นไป) - [ดาวน์โหลด](https://nodejs.org/)
- **MongoDB** (สำหรับฐานข้อมูล) - [ดาวน์โหลด](https://www.mongodb.com/try/download/community)
- **Google Chrome** (สำหรับ automation)
- **npm** หรือ **yarn** (มากับ Node.js)

### ตรวจสอบการติดตั้ง

```bash
node --version
npm --version
```

---

## 🚀 การติดตั้งครั้งแรก

### 1. ติดตั้ง Dependencies

#### Backend
```bash
cd C:\Social-Monitor\backend
npm install
```

#### Frontend
```bash
cd C:\Social-Monitor\fontend
npm install
```

### 2. ตั้งค่า Environment Variables

#### Backend (.env)
ไฟล์: `C:\Social-Monitor\backend\.env`

```env
PORT=8086
DB=mongodb://127.0.0.1:27017/sm
executablePath=C:/Program Files/Google/Chrome/Application/chrome.exe
concurrencyLimit=3
PROXY_ENABLE=false
PROXY_SERVER=http://p.webshare.io:80
PROXY_USERNAME=umpsrygh-rotate
PROXY_PASSWORD=5zwd8ctms3t9
```

#### Frontend (.env)
ไฟล์: `C:\Social-Monitor\fontend\.env`

```env
REACT_APP_BACKEND_URL=http://localhost:8086/
REACT_APP_BACKEND_IMG_URL=http://127.0.0.1:8084/
```

> ⚠️ **สำคัญ**: ถ้าคุณเปลี่ยนพอร์ตของ Backend ต้องเปลี่ยนใน Frontend ด้วย!

### 3. เริ่มต้น MongoDB

```bash
# เปิด MongoDB service
mongod
```

หรือถ้าติดตั้งเป็น Windows Service:
```bash
net start MongoDB
```

---

## ▶️ การรันโปรเจกต์

### วิธีที่ 1: รันแยกกัน (แนะนำ)

#### เปิด Terminal 2 หน้าต่าง

**Terminal 1 - Backend:**
```bash
cd C:\Social-Monitor\backend
node server.js
```

หรือใช้ nodemon (auto-reload):
```bash
npm run start-dev
```

**Terminal 2 - Frontend:**
```bash
cd C:\Social-Monitor\fontend
npm run start-dev
```

### วิธีที่ 2: รันพร้อมกัน (Frontend)

```bash
cd C:\Social-Monitor\fontend
npm run dev
```

> 📝 คำสั่งนี้จะรันทั้ง Frontend และ Server พร้อมกัน

---

## 🎯 คำสั่งที่ใช้บ่อย

### Backend Commands

| คำสั่ง | คำอธิบาย |
|--------|----------|
| `node server.js` | รัน backend server |
| `npm run start-dev` | รัน backend ด้วย nodemon (auto-reload) |
| `npm run start` | รัน backend ด้วย HTTPS |

### Frontend Commands

| คำสั่ง | คำอธิบาย |
|--------|----------|
| `npm run start-dev` | รัน React app (development mode) |
| `npm run start-dev1` | รัน React app บนพอร์ต 80 |
| `npm start` | รัน React app ด้วย HTTPS |
| `npm run build` | Build production version |
| `npm run dev` | รันทั้ง React app และ server พร้อมกัน |

### การเปลี่ยนพอร์ต

**Frontend - เปลี่ยนพอร์ตชั่วคราว:**
```bash
PORT=8086 npm run start-dev
```

**Backend - แก้ไขในไฟล์:**
แก้ไขไฟล์ `backend/server.js` บรรทัดที่ 50:
```javascript
http.createServer(app).listen(8086)  // เปลี่ยนเป็นพอร์ตที่ต้องการ
```

---

## ⚙️ การตั้งค่า

### พอร์ตที่ใช้งาน

| Service | พอร์ต | Protocol |
|---------|------|----------|
| Backend API | 8086 | HTTP |
| Backend API | 443 | HTTPS |
| Frontend | 3000 | HTTP (default) |
| MongoDB | 27017 | TCP |

### โครงสร้างโปรเจกต์

```
C:\Social-Monitor\
├── backend/                 # Backend API Server
│   ├── src/
│   │   ├── controllers/    # Business logic
│   │   ├── models/         # Database models
│   │   ├── router/         # API routes
│   │   └── utils/          # Utility functions
│   ├── server.js           # Main server file
│   ├── package.json
│   └── .env                # Environment variables
│
├── fontend/                # Frontend React App
│   ├── src/                # React source code
│   ├── srcV3/              # React V3 source code
│   ├── public/             # Static files
│   ├── package.json
│   └── .env                # Frontend config
│
└── GUIDE.md               # คู่มือนี้
```

---

## 🔧 การแก้ปัญหา

### ปัญหาที่พบบ่อย

#### 1. Error: Cannot find module 'dev'

**สาเหตุ:** พยายามรันคำสั่ง `npm run dev` ในโฟลเดอร์ที่ไม่ถูกต้อง

**วิธีแก้:**
```bash
# ใช้คำสั่งนี้แทน
npm run start-dev
```

#### 2. Error: Port already in use

**สาเหตุ:** พอร์ตที่ต้องการใช้ถูกใช้งานอยู่แล้ว

**วิธีแก้:**

**Windows:**
```bash
# หาโปรเซสที่ใช้พอร์ต 8086
netstat -ano | findstr :8086

# ปิดโปรเซส (แทน PID ด้วยตัวเลขที่ได้)
taskkill /PID <PID> /F
```

**หรือเปลี่ยนพอร์ต:**
```bash
PORT=8087 npm run start-dev
```

#### 3. MongoDB Connection Error

**สาเหตุ:** MongoDB ไม่ได้เปิดใช้งาน

**วิธีแก้:**
```bash
# เริ่มต้น MongoDB
net start MongoDB

# หรือ
mongod
```

#### 4. Cannot connect to backend

**ตรวจสอบ:**
1. Backend รันอยู่หรือไม่?
2. พอร์ตใน `.env` ของ Frontend ตรงกับ Backend หรือไม่?
3. ตรวจสอบ URL ใน `fontend/.env`:
   ```env
   REACT_APP_BACKEND_URL=http://localhost:8086/
   ```

#### 5. Chrome executable not found

**วิธีแก้:**
แก้ไขไฟล์ `backend/.env`:
```env
executablePath=C:/Program Files/Google/Chrome/Application/chrome.exe
```

หรือหาตำแหน่งที่ติดตั้ง Chrome ของคุณ

---

## 🌐 การเข้าถึงระบบ

หลังจากรันโปรเจกต์สำเร็จ:

- **Frontend:** http://localhost:3000 (หรือพอร์ตที่กำหนด)
- **Backend API:** http://localhost:8086/api/v1
- **Backend HTTPS:** https://localhost:443/api/v1

---

## 📝 Tips & Tricks

### 1. Auto-reload ขณะพัฒนา

ใช้ `nodemon` สำหรับ Backend:
```bash
npm run start-dev
```

React จะ auto-reload อยู่แล้วตอนรัน `npm run start-dev`

### 2. ดู Logs

**Backend:**
- Logs จะแสดงใน Terminal ที่รัน `node server.js`
- ดู request logs: `Request : GET|/api/v1/...`

**Frontend:**
- เปิด Browser Console (F12)
- ดู Network tab สำหรับ API calls

### 3. Clear Cache

ถ้าเจอปัญหาแปลกๆ ลองลบ `node_modules` และติดตั้งใหม่:

```bash
# Backend
cd C:\Social-Monitor\backend
rmdir /s /q node_modules
npm install

# Frontend
cd C:\Social-Monitor\fontend
rmdir /s /q node_modules
npm install
```

---

## 📞 ต้องการความช่วยเหลือเพิ่มเติม?

- ตรวจสอบ logs ใน Terminal
- ดู Browser Console (F12)
- ตรวจสอบว่า MongoDB รันอยู่หรือไม่
- ตรวจสอบไฟล์ `.env` ว่าตั้งค่าถูกต้อง

---

## 🎉 เริ่มต้นใช้งานด่วน (Quick Start)

```bash
# 1. เปิด MongoDB
net start MongoDB

# 2. เปิด Terminal 1 - รัน Backend
cd C:\Social-Monitor\backend
node server.js

# 3. เปิด Terminal 2 - รัน Frontend
cd C:\Social-Monitor\fontend
npm run start-dev

# 4. เปิด Browser ไปที่
# http://localhost:3000
```

---

**สร้างเมื่อ:** 8 ธันวาคม 2025  
**เวอร์ชัน:** 1.0  
**โปรเจกต์:** Social-Monitor
