// ============================================================
// script.js — Lógica frontend de la simulación de reforestación
// ============================================================

// Guarda los datos actuales de la tabla (6 filas × 6 columnas)
var datosTabla = null;

// ============================================================
// Al cargar la página: configurar eventos y cargar datos prueba
// ============================================================
window.onload = function () {
    // Escuchar cambios en los radio buttons
    document.getElementById('radio_propios').addEventListener('change', cambiarModo);
    document.getElementById('radio_prueba').addEventListener('change', cambiarModo);

    // Escuchar cambio en el input de número de tiradas
    document.getElementById('inp_num_tiradas').addEventListener('input', actualizarLabelTiradas);

    // Marcar el label activo del radio seleccionado
    marcarRadioActivo();

    // Cargar los datos de prueba por defecto
    cargarDatosPrueba();
};

// ============================================================
// Cambiar entre modo "Datos propios" y "Datos de prueba"
// ============================================================
function cambiarModo() {
    var modo = getModo();

    // Actualizar estilo de los labels
    marcarRadioActivo();

    if (modo === 'prueba') {
        // Ocultar formulario, cargar datos de prueba directamente
        document.getElementById('seccion_propios').style.display = 'none';
        cargarDatosPrueba();
    } else {
        // Mostrar formulario, ocultar tabla hasta que el usuario registre datos
        document.getElementById('seccion_propios').style.display = 'block';
        document.getElementById('seccion_tabla').style.display   = 'none';
        document.getElementById('seccion_tiradas').style.display = 'none';
        limpiarResultados();
        datosTabla = null;
    }
}

// Devuelve el modo actual ('propios' o 'prueba')
function getModo() {
    var radios = document.querySelectorAll('input[name="modo"]');
    for (var i = 0; i < radios.length; i++) {
        if (radios[i].checked) return radios[i].value;
    }
    return 'prueba';
}

// Pone la clase "activo" en el label del radio seleccionado
function marcarRadioActivo() {
    var labels = document.querySelectorAll('.radio-label');
    labels.forEach(function (label) {
        var radio = label.querySelector('input[type="radio"]');
        if (radio && radio.checked) {
            label.classList.add('activo');
        } else {
            label.classList.remove('activo');
        }
    });
}

// ============================================================
// Cargar datos de prueba desde el servidor
// ============================================================
function cargarDatosPrueba() {
    fetch('/datos_prueba')
        .then(function (res) { return res.json(); })
        .then(function (datos) {
            datosTabla = datos;
            mostrarTabla(datos);
            document.getElementById('seccion_tabla').style.display   = 'block';
            document.getElementById('seccion_tiradas').style.display = 'flex';
            limpiarResultados();
        })
        .catch(function () {
            mostrarToast('Error al cargar datos de prueba', true);
        });
}

// ============================================================
// Mostrar la tabla con los datos recibidos
// ============================================================
function mostrarTabla(datos) {
    var tbody = document.getElementById('tabla_datos_body');
    tbody.innerHTML = '';

    var n = datos.f_iniciales.length;

    for (var i = 0; i < n; i++) {
        var fila = document.createElement('tr');
        fila.innerHTML =
            '<td>' + datos.f_iniciales[i]  + '</td>' +
            '<td>' + datos.f_comidos[i]    + '</td>' +
            '<td>' + datos.s_x_f[i]        + '</td>' +
            '<td>' + datos.porc_raton[i]   + '</td>' +
            '<td>' + datos.porc_germina[i] + '</td>' +
            '<td>' + datos.porc_sobrev[i]  + '</td>';
        tbody.appendChild(fila);
    }
}

// ============================================================
// Registrar datos propios ingresados por el usuario
// ============================================================
function registrarDatosPropios() {
    // Limpiar errores previos
    limpiarErroresFormulario();

    // Leer cada campo como lista de valores separados por coma
    var campos = {
        f_iniciales:  document.getElementById('inp_f_iniciales').value,
        f_comidos:    document.getElementById('inp_f_comidos').value,
        s_x_f:        document.getElementById('inp_s_x_f').value,
        porc_raton:   document.getElementById('inp_porc_raton').value,
        porc_germina: document.getElementById('inp_porc_germina').value,
        porc_sobrev:  document.getElementById('inp_porc_sobrev').value,
    };

    var datos   = {};
    var hayError = false;

    // Parsear y validar cada campo
    for (var campo in campos) {
        var resultado = parsearLista(campos[campo], campo);
        if (resultado === null) {
            hayError = true;
        } else {
            datos[campo] = resultado;
        }
    }

    if (hayError) return;

    // Verificar que todas las listas tengan exactamente 6 valores
    var longitudes = Object.values(datos).map(function (lista) { return lista.length; });
    var todas6 = longitudes.every(function (l) { return l === 6; });

    if (!todas6) {
        mostrarToast('Cada campo debe tener exactamente 6 valores separados por comas', true);
        return;
    }

    // Guardar y mostrar
    datosTabla = datos;
    mostrarTabla(datos);
    document.getElementById('seccion_tabla').style.display   = 'block';
    document.getElementById('seccion_tiradas').style.display = 'flex';
    limpiarResultados();
    mostrarToast('✅ Datos registrados correctamente');
}

// Parsea "1, 2, 3, 4, 5, 6" → [1, 2, 3, 4, 5, 6]
// Si hay error, muestra el mensaje y retorna null
function parsearLista(texto, campo) {
    if (!texto || texto.trim() === '') {
        mostrarErrorCampo(campo, 'Este campo es obligatorio');
        return null;
    }

    var partes = texto.split(',');
    var numeros = [];

    for (var i = 0; i < partes.length; i++) {
        var n = parseInt(partes[i].trim());
        if (isNaN(n)) {
            mostrarErrorCampo(campo, 'Solo se permiten números enteros separados por comas');
            return null;
        }
        numeros.push(n);
    }

    return numeros;
}

function mostrarErrorCampo(campo, mensaje) {
    var input = document.getElementById('inp_' + campo);
    var error = document.getElementById('err_' + campo);
    if (input) input.classList.add('error-input');
    if (error) error.textContent = mensaje;
}

function limpiarErroresFormulario() {
    var campos = ['f_iniciales', 'f_comidos', 's_x_f', 'porc_raton', 'porc_germina', 'porc_sobrev'];
    campos.forEach(function (c) {
        var input = document.getElementById('inp_' + c);
        var error = document.getElementById('err_' + c);
        if (input) input.classList.remove('error-input');
        if (error) error.textContent = '';
    });
}

// ============================================================
// Actualizar el texto del botón cuando cambia el número
// ============================================================
function actualizarLabelTiradas() {
    var n = parseInt(document.getElementById('inp_num_tiradas').value) || 1;
    document.getElementById('label_num').textContent = n;
}

// ============================================================
// Realizar las tiradas → llamar al backend
// ============================================================
function realizarTiradas() {
    if (!datosTabla) {
        mostrarToast('Primero registra o carga los datos', true);
        return;
    }

    var numTiradas = parseInt(document.getElementById('inp_num_tiradas').value) || 1;

    // Deshabilitar botón
    var btn = document.getElementById('btn_tirada');
    btn.disabled = true;
    btn.textContent = 'Calculando...';

    // Preparar payload
    var payload = {
        f_iniciales:   datosTabla.f_iniciales,
        f_comidos:     datosTabla.f_comidos,
        s_x_f:         datosTabla.s_x_f,
        porc_raton:    datosTabla.porc_raton,
        porc_germina:  datosTabla.porc_germina,
        porc_sobrev:   datosTabla.porc_sobrev,
        num_tiradas:   numTiradas,
    };

    fetch('/simular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    })
    .then(function (res) { return res.json(); })
    .then(function (respuesta) {
        if (respuesta.ok) {
            mostrarTarjetasTiradas(respuesta.tiradas);
            mostrarEstadisticas(respuesta.estadisticas, numTiradas);
            mostrarToast('🌱 ' + numTiradas + (numTiradas === 1 ? ' tirada' : ' tiradas') + ' completadas');
        } else {
            mostrarToast('Error: ' + respuesta.error, true);
        }
    })
    .catch(function () {
        mostrarToast('Error de conexión con el servidor', true);
    })
    .finally(function () {
        btn.disabled = false;
        btn.innerHTML = 'Realizar <span id="label_num">' + numTiradas + '</span> ' +
                        (numTiradas === 1 ? 'tirada' : 'tiradas');
    });
}

// ============================================================
// Mostrar las tarjetas de resultados por tirada
// ============================================================
function mostrarTarjetasTiradas(tiradas) {
    var grid = document.getElementById('resultados_grid');
    // Limpiar resultados anteriores
    grid.innerHTML = '';

    document.getElementById('seccion_resultados').style.display = 'block';

    tiradas.forEach(function (t, idx) {
        var tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta-tirada';
        // Retraso escalonado en la animación
        tarjeta.style.animationDelay = (idx * 0.07) + 's';

        tarjeta.innerHTML =
            '<div class="tarjeta-titulo">Tirada # ' + t.numero + '</div>' +
            '<div class="tarjeta-lineas">' +
                '<div class="tarjeta-linea">Frutos iniciales: <strong>' + t.f_iniciales + '</strong></div>' +
                '<div class="tarjeta-linea">Frutos comidos: <strong>' + t.f_comidos + '</strong></div>' +
                '<div class="tarjeta-linea">Frutos finales: <strong>' + t.f_finales + '</strong></div>' +
                '<div class="tarjeta-linea">Semillas por fruto: <strong>' + t.s_x_f + '</strong></div>' +
                '<div class="tarjeta-linea">Parto de <strong>' + t.total_semillas + '</strong> semillas</div>' +
                '<div class="tarjeta-linea">Ratón se come el <strong>' + t.porc_raton + ' %</strong> = <strong>' + t.s_raton + '</strong> semillas</div>' +
                '<div class="tarjeta-linea">Quedan <strong>' + t.s_quedan + '</strong> semillas</div>' +
                '<div class="tarjeta-linea">Germina el <strong>' + t.porc_germina + ' %</strong> = <strong>' + t.s_germinan + '</strong> semillas</div>' +
                '<div class="tarjeta-linea">Sobrevive el <strong>' + t.porc_sobrev + ' %</strong> = <span class="plantula-badge">' + t.plantulas + ' plántulas</span></div>' +
            '</div>';

        grid.appendChild(tarjeta);
    });
}

// ============================================================
// Mostrar estadísticas acumuladas
// ============================================================
function mostrarEstadisticas(est, numTiradas) {
    var caja = document.getElementById('estadisticas_caja');
    caja.innerHTML =
        '<div class="estadistica-linea">Promedio = <span class="estadistica-valor">' + est.promedio + '</span></div>' +
        '<div class="estadistica-linea">Varianza = <span class="estadistica-valor">' + est.varianza + '</span></div>' +
        '<div class="estadistica-linea">Desviación estándar = <span class="estadistica-valor">' + est.desv_std + '</span></div>' +
        '<div class="estadistica-linea">Error estándar = <span class="estadistica-valor">' + est.error_std + '</span></div>' +
        '<div class="estadistica-linea">Rango = <span class="estadistica-valor">' + est.minimo + ' &lt;------&gt; ' + est.maximo + '</span></div>';

    document.getElementById('seccion_estadisticas').style.display = 'block';
}

// ============================================================
// Limpiar resultados
// ============================================================
function limpiarResultados() {
    document.getElementById('resultados_grid').innerHTML     = '';
    document.getElementById('estadisticas_caja').innerHTML  = '';
    document.getElementById('seccion_resultados').style.display    = 'none';
    document.getElementById('seccion_estadisticas').style.display  = 'none';
}

// ============================================================
// Toast de notificación
// ============================================================
function mostrarToast(mensaje, esError) {
    var toast = document.getElementById('toast');
    toast.textContent = mensaje;
    toast.className   = 'toast' + (esError ? ' error' : '');
    toast.classList.add('visible');
    setTimeout(function () {
        toast.classList.remove('visible');
    }, 3000);
}
