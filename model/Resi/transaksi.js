module.exports = (sequelize, DataTypes) => {
  const Transaksi = sequelize.define('Transaksi', {
    status_lama: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },
    status_baru: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    tanggal_transaksi: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    id_resi: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Resis',  // Pastikan nama model 'Resi' sesuai
        key: 'id_resi',  // Kolom yang menjadi primary key di tabel Resi
      },
    },
    id_user: { // Menambahkan kolom id_user sebagai foreign key
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users', // Nama model yang sesuai dengan tabel 'User'
        key: 'id_user', // Kolom yang menjadi primary key di tabel Users
      },
    },
  }, {
    tableName: 'transaksis',  // Menyebutkan nama tabel di database
  });

  // Definisi relasi
  Transaksi.associate = (models) => {
    Transaksi.belongsTo(models.Resi, {
      foreignKey: 'id_resi',
      onDelete: 'CASCADE', // Jika resi dihapus, transaksi terkait juga dihapus
    });
    Transaksi.belongsTo(models.User, {
      foreignKey: 'id_user',
      onDelete: 'CASCADE', // Jika user dihapus, transaksi terkait juga dihapus
    });
  };

  return Transaksi;
};
