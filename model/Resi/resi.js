module.exports = (sequelize, DataTypes) => {
  const Resi = sequelize.define('Resi', {
    id_resi: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,  // Menandakan bahwa id_resi adalah auto increment
    },
    nomor_resi: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true, // Pastikan nomor resi unik
    },
    ekspedisi: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status_terbaru: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    tanggal_status_terbaru: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    status_final: {
      type: DataTypes.ENUM('Selesai', 'Reject', 'Tertunda', 'Dikirim', 'Dalam Perjalanan'),
      allowNull: false,
    },
    tanggal_status_final: {
      type: DataTypes.DATE,
    },
    qty: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    metode_pembayaran: {
      type: DataTypes.ENUM('Transfer', 'COD', 'OVO', 'GoPay', 'DANA'),
      allowNull: false,
    },
    customer_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    no_telepon: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    alamat_pengirim: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    nama_barang: {
      type: DataTypes.STRING,
      allowNull: false,
    }
  }, {
    tableName: 'resis',  // Menyebutkan nama tabel di database
  });

  Resi.associate = (models) => {
    Resi.hasMany(models.Transaksi, {
      foreignKey: 'id_resi',
      onDelete: 'CASCADE',
    });
  };

  return Resi;
};
