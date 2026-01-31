// VALIDACIONES ESTRICTAS
const REGEX_RUC = /^\d{13}$/;  // Exactamente 13 números
const REGEX_TEL = /^\d{10}$/;  // Exactamente 10 números
const FECHA_MIN = new Date('2020-01-01');

function validarModulo(moduleId, data) {
    let errores = [];
    const hoy = new Date();

    // 1. Validación Proveedores
    if(moduleId === 'mod-proveedores') {
        if (!REGEX_RUC.test(data.ruc_proveedor)) errores.push("❌ El RUC debe tener 13 dígitos numéricos exactos.");
        if (!REGEX_TEL.test(data.telefono_proveedor)) errores.push("❌ El teléfono debe tener 10 dígitos.");
    }

    // 2. Validación Fechas (Ingresos, Salidas, Ajustes)
    // Se aplica a cualquier campo que contenga 'fecha' en su ID
    for (const key in data) {
        if (key.includes('fecha') && data[key]) {
            const fechaInput = new Date(data[key]);
            if (fechaInput < FECHA_MIN) {
                errores.push(`❌ La fecha en ${key} no puede ser anterior al 2020.`);
            }
            if (fechaInput > hoy) {
                errores.push(`❌ La fecha en ${key} no puede ser futura.`);
            }
        }
    }

    // 3. Validación de Cantidades Negativas
    if(data.cantidad && parseFloat(data.cantidad) <= 0) {
        errores.push("❌ La cantidad debe ser mayor a 0.");
    }

    return errores;
}

// LÓGICA DE GUARDADO UNIVERSAL
function handleSave(btn) {
    const form = btn.closest('form');
    // Detectamos si es ingreso o salida completo para usar la ID correcta
    let modId = form.closest('.view-section').id;

    // Extracción de datos
    const formData = new FormData(form);
    const data = {};

    // Captura inputs manuales
    form.querySelectorAll('input, select, textarea').forEach(input => {
        if(input.id) data[input.id] = input.value;
    });

    // EJECUTAR VALIDACIONES
    const errores = validarModulo(modId, data);

    if(errores.length > 0) {
        alert(errores.join('\n'));
        return; // Detiene el proceso si hay errores
    }

    // Si pasa validaciones, aquí iría tu lógica de guardar en LocalStorage o BD
    alert("✅ Datos Validados Correctamente. Guardando...");

    // Simulador de autogenerado de ID (Solo visual)
    const idField = form.querySelector('[readonly]');
    if(idField && idField.value === "") {
        idField.value = "NEW-" + Math.floor(Math.random() * 1000);
    }
}
