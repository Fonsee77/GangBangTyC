# ============================================================
# app.py - Servidor principal de la simulación de reforestación
# Hecho con Flask (Python)
# ============================================================

from flask import Flask, render_template, request, jsonify
import random
import math

app = Flask(__name__)

# ============================================================
# DATOS DE PRUEBA fijos (6 filas, valores distintos a la ref.)
# Cada lista tiene 6 valores, uno por fila de la tabla
# ============================================================
DATOS_PRUEBA = {
    'f_iniciales': [7,  13, 5,  10, 16, 9 ],
    'f_comidos':   [2,  4,  1,  3,  5,  2 ],
    's_x_f':       [6,  5,  8,  4,  7,  6 ],
    'porc_raton':  [30, 55, 20, 45, 60, 35],  # porcentaje (0-100)
    'porc_germina':[40, 70, 55, 30, 80, 50],  # porcentaje (0-100)
    'porc_sobrev': [60, 45, 70, 55, 35, 65],  # porcentaje plántulas que sobreviven (0-100)
}


# ============================================================
# RUTA PRINCIPAL
# ============================================================
@app.route('/')
def index():
    return render_template('index.html')


# ============================================================
# RUTA: devuelve los datos de prueba al frontend
# ============================================================
@app.route('/datos_prueba', methods=['GET'])
def datos_prueba():
    return jsonify(DATOS_PRUEBA)


# ============================================================
# RUTA: recibe la tabla de datos + número de tiradas
#        y devuelve los resultados de cada tirada
# ============================================================
@app.route('/simular', methods=['POST'])
def simular():
    try:
        datos = request.get_json()

        # La tabla viene como listas de 6 valores cada columna
        f_iniciales_lista  = datos['f_iniciales']   # lista de ints
        f_comidos_lista    = datos['f_comidos']      # lista de ints
        s_x_f_lista        = datos['s_x_f']          # lista de ints
        porc_raton_lista   = datos['porc_raton']     # lista de ints (porcentaje)
        porc_germina_lista = datos['porc_germina']   # lista de ints (porcentaje)
        porc_sobrev_lista  = datos['porc_sobrev']    # lista de ints (porcentaje)

        num_tiradas = int(datos.get('num_tiradas', 1))

        n_filas = len(f_iniciales_lista)  # debería ser 6

        resultados_tiradas = []

        # ------ Ejecutar cada tirada ------
        for t in range(num_tiradas):

            # Elegir una fila aleatoria de la tabla para esta tirada
            i = random.randint(0, n_filas - 1)

            f_ini      = int(f_iniciales_lista[i])
            f_com      = int(f_comidos_lista[i])
            sxf        = int(s_x_f_lista[i])
            pct_raton  = int(porc_raton_lista[i])
            pct_germ   = int(porc_germina_lista[i])
            pct_sobrev = int(porc_sobrev_lista[i])

            # Calculos paso a paso
            f_finales      = f_ini - f_com
            total_semillas = f_finales * sxf

            s_raton        = round(total_semillas * pct_raton  / 100)
            s_quedan       = total_semillas - s_raton

            s_germinan     = round(s_quedan * pct_germ   / 100)
            plantulas      = round(s_germinan * pct_sobrev / 100)

            resultados_tiradas.append({
                'numero':        t + 1,
                'f_iniciales':   f_ini,
                'f_comidos':     f_com,
                'f_finales':     f_finales,
                's_x_f':         sxf,
                'total_semillas':total_semillas,
                'porc_raton':    pct_raton,
                's_raton':       s_raton,
                's_quedan':      s_quedan,
                'porc_germina':  pct_germ,
                's_germinan':    s_germinan,
                'porc_sobrev':   pct_sobrev,
                'plantulas':     plantulas,
            })

        # ------ Estadísticas sobre las plántulas ------
        valores_plantulas = [r['plantulas'] for r in resultados_tiradas]
        n = len(valores_plantulas)

        promedio  = sum(valores_plantulas) / n
        varianza  = sum((x - promedio) ** 2 for x in valores_plantulas) / n
        desv_std  = math.sqrt(varianza)
        error_std = desv_std / math.sqrt(n) if n > 1 else 0
        minimo    = min(valores_plantulas)
        maximo    = max(valores_plantulas)

        estadisticas = {
            'promedio':  round(promedio, 2),
            'varianza':  round(varianza, 2),
            'desv_std':  round(desv_std, 2),
            'error_std': round(error_std, 2),
            'minimo':    minimo,
            'maximo':    maximo,
        }

        return jsonify({
            'ok': True,
            'tiradas': resultados_tiradas,
            'estadisticas': estadisticas,
        })

    except Exception as e:
        return jsonify({'ok': False, 'error': str(e)})


# ============================================================
if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port)
