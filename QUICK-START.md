# ⚡ Quick Start - Social Monitor

เริ่มต้นใช้งานภายใน 5 นาที!

---

## 📋 ความต้องการของระบบ

### FFmpeg (จำเป็น)
โปรเจคนี้ต้องการ FFmpeg สำหรับการประมวลผลวิดีโอ

**วิธีติดตั้ง:**
1. ดาวน์โหลด FFmpeg จาก: https://www.gyan.dev/ffmpeg/builds/
2. แตกไฟล์และคัดลอก `ffmpeg.exe`, `ffplay.exe`, `ffprobe.exe`
3. วางไฟล์ทั้ง 3 ไว้ในโฟลเดอร์ `backend/`

**หรือใช้คำสั่ง (ถ้ามี Chocolatey):**
```bash
choco install ffmpeg
```

---

## 🎯 เริ่มต้นด่วน

### 1️⃣ เปิด MongoDB
```bash
net start MongoDB
```

### 2️⃣ รัน Backend (Terminal 1)
```bash
cd C:\Social-Monitor\backend
node server.js
```

✅ **เช็คว่าสำเร็จ:** ดูข้อความ `Connected Database.`

### 3️⃣ รัน Frontend (Terminal 2)
```bash
cd C:\Social-Monitor\fontend
npm run start-dev
```

✅ **เช็คว่าสำเร็จ:** Browser จะเปิดอัตโนมัติที่ http://localhost:3000

---

## 📌 คำสั่งสำคัญ

### Backend
```bash
# รันปกติ
node server.js

# รันแบบ auto-reload
npm run start-dev
```

### Frontend
```bash
# รันปกติ (พอร์ต 3000)
npm run start-dev

# รันพอร์ต 80
npm run start-dev1

# เปลี่ยนพอร์ตชั่วคราว
PORT=8086 npm run start-dev

# รัน static file server บนพอร์ต 8086
npx http-server -p 8086
```

---

## 🔗 URL ที่ใช้งาน

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8086/api/v1
- **MongoDB:** mongodb://127.0.0.1:27017/sm

---

## ⚠️ แก้ปัญหาด่วน

### พอร์ตถูกใช้งานอยู่
```bash
# หาโปรเซสที่ใช้พอร์ต
netstat -ano | findstr :8086

# ปิดโปรเซส
taskkill /PID <PID> /F
```

### MongoDB ไม่ทำงาน
```bash
net start MongoDB
```

### ไม่เชื่อมต่อ Backend ได้
1. ตรวจสอบว่า Backend รันอยู่
2. เช็คพอร์ตใน `fontend/.env`:
   ```
   REACT_APP_BACKEND_URL=http://localhost:8086/
   ```

---

## 📚 คู่มือฉบับเต็ม

อ่านคู่มือฉบับสมบูรณ์ที่ [GUIDE.md](./GUIDE.md)

---

**Happy Coding! 🚀**
