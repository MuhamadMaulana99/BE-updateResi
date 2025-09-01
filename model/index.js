// index.js
const Sequelize = require("sequelize");

// Inisialisasi koneksi Sequelize
const sequelize = new Sequelize("db_resi_app", "root", "", {
  host: "localhost",
  dialect: "mysql",
});

const modelUser = require("./Auth/user.js")(
  sequelize,
  Sequelize.DataTypes
);
const modelResi = require("./Resi/resi.js")(
  sequelize,
  Sequelize.DataTypes
);
const modelTransaksi = require("./Resi/transaksi.js")(
  sequelize,
  Sequelize.DataTypes
);


// Buat objek db
const db = {
  sequelize,
  models: { modelUser, modelResi, modelTransaksi },
};
console.log(db.models, 'modell');

const assocBag = {
  ...db.models,
  User: modelUser,
  Resi: modelResi,
  Transaksi: modelTransaksi,
};

Object.values(db.models).forEach((model) => {
  if (model.associate) {
    model.associate(assocBag);  // <-- pakai bag yang punya key User/Resi/Transaksi
  }
});

try {
  sequelize.authenticate();
  console.log("Connection has been established successfully.");
} catch (error) {
  console.error("Unable to connect to the database:", error);
}

module.exports = db;
