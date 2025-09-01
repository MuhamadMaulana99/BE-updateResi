'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Tambah kolom id_user jika belum ada
    const table = await queryInterface.describeTable('Transaksis');
    if (!table['id_user']) {
      await queryInterface.addColumn('Transaksis', 'id_user', {
        type: Sequelize.INTEGER,
        allowNull: false, // atau true kalau sementara
      });
    }

    // Tambah constraint FK ke Users.id (atau Users.id_users — sesuaikan!)
    await queryInterface.addConstraint('Transaksis', {
      fields: ['id_user'],
      type: 'foreign key',
      name: 'fk_transaksis_id_user_users', // nama constraint unik
      references: {
        table: 'Users',
        field: 'id_user', // atau 'id_users' kalau PK Users Anda itu
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('Transaksis', 'fk_transaksis_id_user_users');
    await queryInterface.removeColumn('Transaksis', 'id_user');
  }
};
