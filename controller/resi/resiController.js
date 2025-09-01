const XLSX = require('xlsx');
const { sequelize, models: { modelUser,modelResi, modelTransaksi } } = require("../../model/index.js");

module.exports = {
    uploadExcel: async (req, res) => {
        if (!req.file) return res.status(400).json({ message: 'File Excel tidak ditemukan.' });

        // safety: butuh id user untuk log
        if (!req.user?.id) {
            return res.status(401).json({ message: 'User ID tidak ada di token. Login ulang.' });
        }

        const errors = [];
        let inserted = 0, updated = 0, logged = 0;

        try {
            const wb = XLSX.readFile(req.file.path);
            const sheet = wb.Sheets[wb.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(sheet);

            for (const [i, row] of rows.entries()) {
                const line = i + 2; // header = row 1

                const {
                    nomor_resi,
                    ekspedisi,
                    status_terbaru,
                    tanggal_status_terbaru,
                    status_final,
                    tanggal_status_final,
                    qty,
                    metode_pembayaran,
                    customer_name,
                    no_telepon,
                    alamat_pengirim,
                    nama_barang,
                } = row;

                // Validasi minimal
                if (!nomor_resi || !ekspedisi || !status_terbaru || !tanggal_status_terbaru ||
                    !status_final || !qty || !metode_pembayaran || !customer_name ||
                    !no_telepon || !alamat_pengirim || !nama_barang) {
                    errors.push({ line, error: 'Kolom wajib ada yang kosong', row });
                    continue;
                }

                // Jalankan tiap baris dalam transaksi DB agar konsisten
                await sequelize.transaction(async (t) => {
                    const existing = await modelResi.findOne({ where: { nomor_resi }, transaction: t });

                    if (existing) {
                        const oldStatus = existing.status_terbaru ?? null;

                        // Update Resi
                        await existing.update({
                            status_terbaru,
                            tanggal_status_terbaru,
                            status_final,
                            tanggal_status_final,
                        }, { transaction: t });
                        updated++;

                        // Catat Transaksi
                        await modelTransaksi.create({
                            status_lama: oldStatus,             // pastikan model izinkan null atau pakai 'BARU'
                            status_baru: status_terbaru,
                            tanggal_transaksi: new Date(),
                            id_resi: existing.id_resi,
                            id_user: req.user.id,
                        }, { transaction: t });
                        logged++;
                    } else {
                        // Insert Resi baru
                        const newResi = await modelResi.create({
                            nomor_resi,
                            ekspedisi,
                            status_terbaru,
                            tanggal_status_terbaru,
                            status_final,
                            tanggal_status_final,
                            qty,
                            metode_pembayaran,
                            customer_name,
                            no_telepon,
                            alamat_pengirim,
                            nama_barang,
                        }, { transaction: t });
                        inserted++;

                        // Catat Transaksi pertama
                        await modelTransaksi.create({
                            status_lama: null,                  // kalau model NOT NULL: ganti 'BARU'
                            status_baru: status_terbaru,
                            tanggal_transaksi: new Date(),
                            id_resi: newResi.id_resi,
                            id_user: req.user.id,
                        }, { transaction: t });
                        logged++;
                    }
                }).catch((e) => {
                    // tangkap error per baris agar baris lain tetap jalan
                    errors.push({ line, error: e.message, row });
                });
            }

            return res.status(200).json({
                message: 'Selesai memproses Excel',
                summary: { inserted, updated, transaksi_logged: logged, errors: errors.length },
                errors, // kirim rincian baris bermasalah untuk debug
            });
        } catch (e) {
            console.error('Fatal error uploadExcel:', e);
            return res.status(500).json({ message: 'Internal Server Error', errorMessage: e.message });
        }
    },
    // === GET HISTORY BERDASARKAN RESI ===
    getHistoryByResi: async (req, res) => {
        try {
            const { nomor_resi } = req.params || {};
            const { id_resi, page = 1, limit = 20, sort = 'DESC' } = req.query;

            let resiRow = null;
            if (nomor_resi) {
                resiRow = await modelResi.findOne({ where: { nomor_resi } });
                if (!resiRow) return res.status(404).json({ message: 'Resi tidak ditemukan', nomor_resi });
            } else if (id_resi) {
                resiRow = await modelResi.findOne({ where: { id_resi } });
                if (!resiRow) return res.status(404).json({ message: 'Resi tidak ditemukan', id_resi });
            } else {
                return res.status(400).json({ message: 'Harus menyertakan nomor_resi (params) atau id_resi (query)' });
            }

            const pageNum = Math.max(parseInt(page, 10) || 1, 1);
            const pageSize = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 200);
            const orderDir = String(sort).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

            const { count, rows } = await modelTransaksi.findAndCountAll({
                where: { id_resi: resiRow.id_resi },
                include: [
                    { model: modelResi, attributes: ['id_resi', 'nomor_resi', 'ekspedisi'] },
                    { model: modelUser, attributes: ['id_user', 'nama_user', 'email_user'], required: false },
                ],
                order: [['tanggal_transaksi', orderDir], ['createdAt', orderDir]],
                limit: pageSize,
                offset: (pageNum - 1) * pageSize,
            });

            return res.status(200).json({
                message: 'Histori status berhasil diambil',
                resi: {
                    id_resi: resiRow.id_resi,
                    nomor_resi: resiRow.nomor_resi,
                    ekspedisi: resiRow.ekspedisi,
                    status_terbaru: resiRow.status_terbaru,
                    tanggal_status_terbaru: resiRow.tanggal_status_terbaru,
                },
                pagination: {
                    page: pageNum,
                    limit: pageSize,
                    total: count,
                    total_pages: Math.ceil(count / pageSize),
                },
                data: rows.map(r => ({
                    status_lama: r.status_lama,
                    status_baru: r.status_baru,
                    tanggal_transaksi: r.tanggal_transaksi,
                    createdAt: r.createdAt,
                    updatedAt: r.updatedAt,
                    by_user: r.User ? {
                        id_user: r.User.id_user,
                        name: r.User.name,
                        email: r.User.email
                    } : null
                })),
            });
        } catch (e) {
            console.error('getHistoryByResi error:', e);
            return res.status(500).json({ message: 'Internal Server Error', errorMessage: e.message });
        }
    },
};
