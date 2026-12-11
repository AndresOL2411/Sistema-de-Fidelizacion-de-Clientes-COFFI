# =====================================================
# COFFI - RUTAS DE ESTUDIANTES
# =====================================================

# =====================================================
# 1. IMPORTACIONES
# =====================================================

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session
from datetime import date, timedelta
from decimal import Decimal
from backend.database.conexion import obtener_db

from backend.seguridad.dependencias import requerir_estudiante

from backend.schemas.autenticacion import UsuarioAutenticado

from backend.schemas.estudiantes import (
    DashboardEstudiante,
    HistorialEstudiante,
    CompraEstudiante
)


# =====================================================
# 2. CONFIGURACIÓN DEL ROUTER
# =====================================================

router = APIRouter(
    prefix="/api/estudiantes",
    tags=["Estudiantes"]
)


# =====================================================
# 3. OBTENER INFORMACIÓN DEL ESTUDIANTE
# =====================================================

def obtener_estudiante(
    db: Session,
    usuario_id: int
):

    consulta = text("""
        SELECT
            E.EstudianteID,
            U.Nombre,
            E.Matricula,
            U.Correo,
            E.Carrera,
            E.Institucion
        FROM Estudiantes E
        INNER JOIN Usuarios U
            ON E.UsuarioID = U.UsuarioID
        WHERE E.UsuarioID = :usuario_id
    """)

    estudiante = db.execute(
        consulta,
        {"usuario_id": usuario_id}
    ).mappings().first()

    if estudiante is None:

        raise HTTPException(
            status_code=404,
            detail="No se encontró el perfil del estudiante."
        )

    return estudiante


# =====================================================
# 4. CALCULAR RACHA ACTUAL Y MEJOR RACHA
# =====================================================

def calcular_rachas(
    db: Session,
    estudiante_id: int
):

    # Obtener los días únicos en los que
    # el estudiante realizó compras.

    consulta = text("""
        SELECT DISTINCT
            CAST(Fecha AS DATE) AS Dia
        FROM Compras
        WHERE EstudianteID = :estudiante_id
        ORDER BY Dia DESC
    """)

    resultados = db.execute(
        consulta,
        {"estudiante_id": estudiante_id}
    ).mappings().all()

    fechas = [fila["Dia"] for fila in resultados]

    # Si no existen compras, no existe racha.

    if not fechas:

        return 0, 0


    # =============================================
    # CALCULAR LA RACHA ACTUAL
    # =============================================

    hoy = date.today()

    ayer = hoy - timedelta(days=1)

    racha_actual = 0

    dias_compra = set(fechas)

    # La racha se conserva si la última compra
    # ocurrió hoy o ayer.

    if fechas[0] in (hoy, ayer):

        dia_actual = fechas[0]

        while dia_actual in dias_compra:

            racha_actual += 1

            dia_actual -= timedelta(days=1)


    # =============================================
    # CALCULAR LA MEJOR RACHA HISTÓRICA
    # =============================================

    fechas_ordenadas = sorted(fechas)

    mejor_racha = 1

    racha_temporal = 1

    for indice in range(1, len(fechas_ordenadas)):

        diferencia = (
            fechas_ordenadas[indice]
            - fechas_ordenadas[indice - 1]
        ).days

        if diferencia == 1:

            racha_temporal += 1

        else:

            racha_temporal = 1

        mejor_racha = max(
            mejor_racha,
            racha_temporal
        )

    return racha_actual, mejor_racha


# =====================================================
# 5. DASHBOARD DEL ESTUDIANTE
# =====================================================

@router.get(
    "/dashboard",
    response_model=DashboardEstudiante
)

def consultar_dashboard(
    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),
    db: Session = Depends(obtener_db)
):

    # Identificar al estudiante autenticado.

    estudiante = obtener_estudiante(
        db,
        usuario.usuario_id
    )

    estudiante_id = estudiante["EstudianteID"]

    parametros = {
        "estudiante_id": estudiante_id
    }


    # =============================================
    # 6. CONSULTAR PUNTOS DISPONIBLES
    # =============================================

    consulta_puntos = text("""
        SELECT COALESCE(SUM(Puntos), 0)
        FROM Movimientos
        WHERE EstudianteID = :estudiante_id
    """)

    puntos = db.execute(
        consulta_puntos,
        parametros
    ).scalar_one()


    # =============================================
    # 7. CONSULTAR TOTAL DE COMPRAS
    # =============================================

    consulta_compras = text("""
        SELECT COUNT(*)
        FROM Compras
        WHERE EstudianteID = :estudiante_id
    """)

    total_compras = db.execute(
        consulta_compras,
        parametros
    ).scalar_one()


    # =============================================
    # 8. CONSULTAR CANJES ENTREGADOS
    # =============================================

    consulta_canjes = text("""
        SELECT COUNT(*)
        FROM Canjes
        WHERE EstudianteID = :estudiante_id
        AND Estado = 'Entregado'
    """)

    total_canjes = db.execute(
        consulta_canjes,
        parametros
    ).scalar_one()


    # =============================================
    # 9. CONSULTAR PUNTOS HISTÓRICOS
    # =============================================

    consulta_acumulados = text("""
        SELECT COALESCE(SUM(Puntos), 0)
        FROM Movimientos
        WHERE EstudianteID = :estudiante_id
        AND Tipo = 'Ganado'
    """)

    puntos_acumulados = db.execute(
        consulta_acumulados,
        parametros
    ).scalar_one()


    # =============================================
    # 10. CALCULAR RACHAS
    # =============================================

    racha_actual, mejor_racha = calcular_rachas(
        db,
        estudiante_id
    )


    # =============================================
    # 11. DEVOLVER INFORMACIÓN DEL DASHBOARD
    # =============================================

    return DashboardEstudiante(

        estudiante_id=estudiante_id,

        nombre=estudiante["Nombre"],

        matricula=estudiante["Matricula"],

        correo=estudiante["Correo"],

        carrera=estudiante["Carrera"],

        institucion=estudiante["Institucion"],

        puntos=puntos,

        racha_actual=racha_actual,

        total_compras=total_compras,

        total_canjes=total_canjes,

        puntos_acumulados=puntos_acumulados,

        mejor_racha=mejor_racha

    )


# =====================================================
# 12. HISTORIAL DE COMPRAS
# =====================================================

@router.get(
    "/historial",
    response_model=HistorialEstudiante
)

def consultar_historial(
    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),
    db: Session = Depends(obtener_db)
):

    estudiante = obtener_estudiante(
        db,
        usuario.usuario_id
    )

    estudiante_id = estudiante["EstudianteID"]


    # =============================================
    # 13. CONSULTAR COMPRAS Y PUNTOS OBTENIDOS
    # =============================================

    consulta = text("""
        SELECT
            C.CompraID AS compra_id,
            CA.Nombre AS cafeteria,
            C.Importe AS importe,
            COALESCE(M.Puntos, 0) AS puntos,
            C.MetodoIdentificacion
                AS metodo_identificacion,
            C.Fecha AS fecha

        FROM Compras C

        INNER JOIN Cafeterias CA
            ON C.CafeteriaID = CA.CafeteriaID

        LEFT JOIN Movimientos M
            ON C.CompraID = M.CompraID
            AND M.Tipo = 'Ganado'

        WHERE C.EstudianteID = :estudiante_id

        ORDER BY C.Fecha DESC, C.CompraID DESC
    """)

    resultados = db.execute(
        consulta,
        {"estudiante_id": estudiante_id}
    ).mappings().all()


    # Convertir los resultados en diccionarios.

    compras = [
        dict(compra)
        for compra in resultados
    ]


    # =============================================
    # 14. CALCULAR RESUMEN DEL HISTORIAL
    # =============================================

    total_compras = len(compras)

    total_gastado = sum(
        (Decimal(str(compra["importe"])) for compra in compras),
        Decimal("0")
    )

    puntos_obtenidos = sum(
        (Decimal(str(compra["puntos"])) for compra in compras),
        Decimal("0")
    )

    # =============================================
    # 15. DEVOLVER HISTORIAL
    # =============================================

    return HistorialEstudiante(

        total_compras=total_compras,

        total_gastado=total_gastado,

        puntos_obtenidos=puntos_obtenidos,

        compras=[
            CompraEstudiante(**compra)
            for compra in compras
        ]

    )