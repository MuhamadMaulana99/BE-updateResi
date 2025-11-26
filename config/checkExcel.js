function checkExcel(inputFields, schemaData) {
    const courierFieldLists = schemaData.courier_field_lists;

    // Normalisasi field input menjadi Set untuk pencarian yang efisien
    const inputFieldsSet = new Set(inputFields);
    const totalInputFields = inputFields.length;

    if (totalInputFields === 0) {
        return {
            bestCourier: null,
            maxPercentage: 0,
            matchResults: {}
        };
    }

    let matchResults = {};
    let bestCourier = null;
    let maxPercentage = -1;

    for (const courier in courierFieldLists) {
        if (courierFieldLists.hasOwnProperty(courier)) {
            const courierFields = courierFieldLists[courier];
            let matchCount = 0;

            // Hitung jumlah kolom input yang cocok dengan daftar kolom kurir
            for (const field of inputFieldsSet) {
                if (courierFields.includes(field)) {
                    matchCount++;
                }
            }

            // Hitung persentase kecocokan
            const matchPercentage = (matchCount / totalInputFields) * 100;

            matchResults[courier] = {
                matches: matchCount,
                totalInputFields: totalInputFields,
                percentage: parseFloat(matchPercentage.toFixed(2)),
                courierFieldsCount: courierFields.length
            };

            // Perbarui kurir dengan kecocokan tertinggi
            if (
                matchPercentage > maxPercentage ||
                (matchPercentage === maxPercentage &&
                    courierFields.length > (courierFieldLists[bestCourier]?.length || 0))
            ) {

                maxPercentage = matchPercentage;
                bestCourier = courier;
            }
        }
    }

    return {
        bestCourier: bestCourier,
        maxPercentage: parseFloat(maxPercentage.toFixed(2)),
        matchResults: matchResults
    };
}

module.exports = checkExcel
