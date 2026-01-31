// UBICACIÓN: modelos/InventarioModel.js

const KEYS = {
    PROD: 'erp_productos',
    CAT: 'erp_categorias',
    PROV: 'erp_proveedores',
    BOD: 'erp_bodegas',
    ING: 'erp_ingresos',
    DET_ING: 'erp_det_ingresos', // Tabla Detalle_Ingreso
    SAL: 'erp_salidas',
    DET_SAL: 'erp_det_salidas',  // Tabla Detalle_Salida
    AJU: 'erp_ajustes'
};

// Contadores para IDs (PKs)
const COUNTERS = JSON.parse(localStorage.getItem('erp_counters')) || {
    PROD:1, CAT:1, PROV:1, BOD:1, ING:1, SAL:1, AJU: 1
};

// --- DAO (Data Access Object) ---
const getLS = k => JSON.parse(localStorage.getItem(k)) || [];
const setLS = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const saveCounter = () => localStorage.setItem('erp_counters', JSON.stringify(COUNTERS));

function generateId(prefix, type) {
    return prefix + String(COUNTERS[type]).padStart(4, '0');
}

function incrementId(type) {
    COUNTERS[type]++;
    saveCounter();
}

function saveGeneric(key, data, counterType) {
    const list = getLS(key);
    list.push(data);
    setLS(key, list);
    incrementId(counterType);
}

// --- CÁLCULOS DE STOCK (Tabla Stock_Bodega calculada) ---
function calcularStockEnBodega(prodId, bodegaId) {
    const ingresos = getLS(KEYS.DET_ING).filter(d => d.id_producto == prodId && d.bodega == bodegaId);
    const salidas = getLS(KEYS.DET_SAL).filter(d => d.id_producto == prodId && d.id_bodega == bodegaId);
    const ajustes = getLS(KEYS.AJU).filter(a => a.id_producto == prodId && a.id_bodega == bodegaId);

    const totalIn = ingresos.reduce((sum, item) => sum + parseFloat(item.cantidad), 0);
    const totalOut = salidas.reduce((sum, item) => sum + parseFloat(item.cantidad), 0);

    const ajusteEntrada = ajustes.filter(a => a.tipo === 'Entrada').reduce((sum, item) => sum + parseFloat(item.cantidad), 0);
    const ajusteSalida = ajustes.filter(a => a.tipo === 'Salida').reduce((sum, item) => sum + parseFloat(item.cantidad), 0);

    return (totalIn + ajusteEntrada) - (totalOut + ajusteSalida);
}

function calcularStockGlobal(prodId) {
    const bodegas = getLS(KEYS.BOD);
    let stockTotal = 0;
    bodegas.forEach(b => stockTotal += calcularStockEnBodega(prodId, b.id));
    return stockTotal;
}
