module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        id_user: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,  // Menandakan bahwa id_user adalah auto increment
        },
        nama_user: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email_user: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        password_user: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        role_user: {
            type: DataTypes.ENUM('SuperAdmin', 'Admin', 'User', 'CS'),
            allowNull: false,
        }
    }, {
        tableName: 'users',  // Menyebutkan nama tabel di database
    });

    User.associate = (models) => {
        // Relasi satu User dapat memiliki banyak Transaksi
        User.hasMany(models.Transaksi, {
            foreignKey: 'id_user',
            onDelete: 'CASCADE', // Jika user dihapus, transaksi terkait juga dihapus
        });
    };

    return User;
};
