const { models: { modelUser } } = require("../../model/index.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

module.exports = {
  // Menambahkan pengguna baru
  addUser: async (req, res) => {
    const { nama_user, email_user, password_user, role_user } = req.body;

    try {
      // Cek apakah email sudah digunakan
      const existingUser = await modelUser.findOne({ where: { email_user } });

      if (existingUser) {
        return res.status(400).json({
          message: "Email sudah digunakan, silakan pilih email yang lain.",
        });
      }

      // Hash password sebelum disimpan
      const hashedPassword = await bcrypt.hash(password_user, 10);

      // Buat pengguna baru
      const newUser = await modelUser.create({
        nama_user,
        email_user,
        password_user: hashedPassword,
        role_user,
      });

      // Kembalikan response dengan data pengguna yang baru dibuat
      return res.status(201).json({
        message: "Registrasi berhasil",
        data: {
          id: newUser.id_users, // Ganti dengan kolom yang sesuai dari model Anda
          nama_user: newUser.nama_user,
          email_user: newUser.email_user,
          role_user: newUser.role_user,
        },
      });
    } catch (error) {
      console.error("Error during registration:", error);
      return res.status(500).json({
        message: "Internal Server Error",
        errorMessage: error.message,
      });
    }
  },

  // Login pengguna
  LoginUser: async (req, res) => {
    const { email_user, password_user } = req.body;

    try {
      if (!email_user || !password_user) {
        return res.status(400).json({
          message: "Email dan password harus diisi",
        });
      }
      // Cari pengguna berdasarkan email
      const user = await modelUser.findOne({ where: { email_user } });
      console.log(user, 'userr')

      // Jika pengguna tidak ditemukan
      if (!user || !user.password_user) {
        return res.status(401).json({
          message: "Email atau password salah",
        });
      }

      // Verifikasi password
      const isPasswordValid = await bcrypt.compare(password_user, user.password_user);

      if (!isPasswordValid) {
        return res.status(401).json({
          message: "Email atau password salah",
        });
      }

      // Pastikan JWT_SECRET tersedia
      if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is not set in environment variables");
        return res.status(500).json({
          message: "Internal Server Error",
        });
      }

      // Buat token JWT
      const token = jwt.sign(
        {
          id: user.id_user, // Ubah sesuai dengan struktur model Anda
          email_user: user.email_user,
          role_user: user.role_user,
        },
        process.env.JWT_SECRET,
        { expiresIn: "12h" } // Token berlaku selama 1 jam
      );

      return res.status(200).json({
        message: "Login Berhasil",
        token, // Mengirimkan token ke client
        user: {
          id: user.id_users,
          email_user: user.email_user,
          role_user: user.role_user,
        },
      });
    } catch (error) {
      console.error("Error during login:", error);
      return res.status(500).json({
        message: "Internal Server Error",
        errorMessage: error.message,
      });
    }
  },

  // Mendapatkan semua pengguna
  getUser: async (req, res) => {
    try {
      const getUsers = await modelUser.findAll({
        attributes: ["id_user", "nama_user", "email_user", "role_user"],
      });
      res.json(getUsers);
    } catch (error) {
      console.error("Error retrieving users:", error);
      res.status(500).json({ message: "Error retrieving users", errorMessage: error.message });
    }
  },

  // Mendapatkan pengguna berdasarkan role
  getUserByRole: async (req, res) => {
    const { role_user } = req.params;

    try {
      const getUsersByRole = await modelUser.findAll({
        where: { role_user },
        attributes: ["id_user", "nama_user", "email_user", "role_user"],
      });
      res.json(getUsersByRole);
    } catch (error) {
      console.error("Error retrieving users by role:", error);
      res.status(500).json({ message: "Error retrieving users by role", errorMessage: error.message });
    }
  },

  // Memperbarui data pengguna
  putUser: async (req, res) => {
    const id = req.params.id; // Mengambil ID dari parameter URL
    const { nama_user, email_user, password_user, role_user } = req.body;

    try {
      // Jika password diberikan, hash password baru
      let updatedData = { nama_user, email_user, role_user };
      if (password_user) {
        const hashedPassword = await bcrypt.hash(password_user, 10);
        updatedData.password_user = hashedPassword;
      }

      // Memperbarui data pengguna
      const [updated] = await modelUser.update(updatedData, {
        where: {
          id_users: id,
        },
      });

      // Memeriksa apakah ada data yang diperbarui
      if (updated === 0) {
        return res.status(404).json({
          message: "Pengguna tidak ditemukan atau tidak ada perubahan yang dilakukan.",
        });
      } else {
        return res.status(200).json({
          message: `Pengguna dengan ID ${id} telah diperbarui.`,
          updatedData: { nama_user, email_user, role_user },
        });
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Internal Server Error",
        errorMessage: error.message,
      });
    }
  },

  // Menghapus pengguna
  deleteUser: async (req, res) => {
    const id = req.params.id;

    try {
      const del = await modelUser.destroy({
        where: {
          id_users: id,
        },
      });

      if (del === 0) {
        return res.status(404).json({
          message: "Pengguna tidak ditemukan atau sudah dihapus.",
        });
      } else {
        return res.status(200).json({
          message: `Pengguna dengan ID ${id} telah dihapus.`,
        });
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Internal Server Error",
        errorMessage: error.message,
      });
    }
  },
};
