const express = require("express");
const multer = require('multer');
const loginController = require("../controller/auth/loginController.js");
const resiController = require("../controller/resi/resiController.js");
const authMiddleware = require("../controller/config/authMiddleware.js");

const routers = express.Router();

// 🟢 Tanpa Auth (Public Routes)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Tentukan folder penyimpanan file
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname); // Nama file yang unik
    }
});

// Inisialisasi multer untuk menangani upload file
const upload = multer({ storage: storage });

// Rute untuk upload Excel (dengan auth)
routers.post("/login", loginController.LoginUser);
routers.post("/register", loginController.addUser);

// 🔴 Dengan Auth (Protected Routes)
routers.get("/allUser", authMiddleware, loginController.getUser);
routers.get("/allUserByRoles", authMiddleware, loginController.getUserByRole);
routers.delete("/allUser/:id", authMiddleware, loginController.deleteUser);
routers.put("/allUser/:id", authMiddleware, loginController.putUser);

routers.post('/updateResi', authMiddleware, upload.single('file'), resiController.uploadExcel)
routers.get('/resi/:nomor_resi/histori', resiController.getHistoryByResi);


module.exports = routers;
