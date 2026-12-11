# =============================================
# SISTEMA COFFI
# RUTAS DE AUTENTICACIÓN
# =============================================

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session
from pwdlib import PasswordHash
from backend.seguridad.dependencias import obtener_usuario_actual
from backend.database.conexion import obtener_db
from sqlalchemy.exc import IntegrityError
from backend.schemas.autenticacion import (
    InicioSesion,
    UsuarioAutenticado,
    RespuestaInicioSesion,
    RegistroEstudiante,
    RespuestaRegistro
)

from backend.seguridad.tokens import crear_token


# =============================================
# 1. CONFIGURAR LAS RUTAS DE AUTENTICACIÓN
# =============================================

router = APIRouter(
    prefix="/api/autenticacion",
    tags=["Autenticación"]
)


# =============================================
# 2. CONFIGURAR LA SEGURIDAD DE CONTRASEÑAS
# =============================================

# Utilizamos Argon2id para verificar las
# contraseñas almacenadas en SQL Server.

password_hash = PasswordHash.recommended()


# =============================================
# 3. RUTA DE INICIO DE SESIÓN
# =============================================

@router.post(
    "/login",
    response_model=RespuestaInicioSesion
)
def iniciar_sesion(
    datos: InicioSesion,
    db: Session = Depends(obtener_db)
):

    # =========================================
    # 4. NORMALIZAR EL CORREO ELECTRÓNICO
    # =========================================

    correo = datos.correo.strip().lower()


    # =========================================
    # 5. BUSCAR AL USUARIO EN SQL SERVER
    # =========================================

    consulta = text("""
        SELECT
            UsuarioID,
            Nombre,
            Correo,
            ContrasenaHash,
            Rol,
            CorreoVerificado,
            Activo

        FROM Usuarios

        WHERE Correo = :correo
    """)

    usuario = db.execute(
        consulta,
        {"correo": correo}
    ).mappings().first()


    # =========================================
    # 6. COMPROBAR QUE EL USUARIO EXISTA
    # =========================================

    if usuario is None:

        raise HTTPException(
            status_code=401,
            detail="Correo o contraseña incorrectos."
        )


    # =========================================
    # 7. VERIFICAR LA CONTRASEÑA
    # =========================================

    contrasena_correcta = password_hash.verify(
        datos.contrasena,
        usuario["ContrasenaHash"]
    )

    if not contrasena_correcta:

        raise HTTPException(
            status_code=401,
            detail="Correo o contraseña incorrectos."
        )


    # =========================================
    # 8. COMPROBAR QUE LA CUENTA ESTÉ ACTIVA
    # =========================================

    if not usuario["Activo"]:

        raise HTTPException(
            status_code=403,
            detail="Esta cuenta se encuentra desactivada."
        )


    # =========================================
    # 9. COMPROBAR EL CORREO VERIFICADO
    # =========================================

    if not usuario["CorreoVerificado"]:

        raise HTTPException(
            status_code=403,
            detail="Debes verificar tu correo electrónico."
        )


    # =========================================
    # 10. GENERAR EL TOKEN DE ACCESO
    # =========================================

    token = crear_token(
        usuario_id=usuario["UsuarioID"],
        rol=usuario["Rol"]
    )


    # =========================================
    # 11. PREPARAR LOS DATOS DEL USUARIO
    # =========================================

    usuario_autenticado = UsuarioAutenticado(
        usuario_id=usuario["UsuarioID"],
        nombre=usuario["Nombre"],
        correo=usuario["Correo"],
        rol=usuario["Rol"],
        correo_verificado=bool(
            usuario["CorreoVerificado"]
        )
    )


    # =========================================
    # 12. DEVOLVER LA RESPUESTA AL FRONTEND
    # =========================================

    return RespuestaInicioSesion(
        mensaje="Inicio de sesión exitoso.",
        access_token=token,
        token_type="bearer",
        usuario=usuario_autenticado
    )

# =============================================
# 13. CONSULTAR LA SESIÓN ACTUAL
# =============================================

@router.get(
    "/sesion",
    response_model=UsuarioAutenticado
)
def consultar_sesion(
    usuario: UsuarioAutenticado = Depends(
        obtener_usuario_actual
    )
):

    return usuario

# =============================================
# 14. REGISTRO DE NUEVOS ESTUDIANTES
# =============================================

@router.post(
    "/registro",
    response_model=RespuestaRegistro,
    status_code=201
)
def registrar_estudiante(
    datos: RegistroEstudiante,
    db: Session = Depends(obtener_db)
):

    # =========================================
    # 15. NORMALIZAR LOS DATOS
    # =========================================

    nombre = " ".join(datos.nombre.split())
    matricula = datos.matricula.strip()
    correo = datos.correo.strip().lower()
    carrera = datos.carrera.strip()


    # =========================================
    # 16. VALIDAR LOS DATOS PERSONALES
    # =========================================

    if len(nombre) < 3 or len(carrera) < 3:

        raise HTTPException(
            status_code=400,
            detail="Completa correctamente tus datos."
        )


    # =========================================
    # 17. VALIDAR EL CORREO INSTITUCIONAL
    # =========================================

    correo_esperado = (
        f"{matricula}@aguascalientes.tecnm.mx"
    )

    if correo != correo_esperado:

        raise HTTPException(
            status_code=400,
            detail=(
                "El correo institucional debe "
                "corresponder con tu matrícula."
            )
        )


    # =========================================
    # 18. VALIDAR LAS CONTRASEÑAS
    # =========================================

    if datos.contrasena != datos.confirmar_contrasena:

        raise HTTPException(
            status_code=400,
            detail="Las contraseñas no coinciden."
        )


    # =========================================
    # 19. COMPROBAR SI EL CORREO YA EXISTE
    # =========================================

    correo_existente = db.execute(
        text("""
            SELECT UsuarioID
            FROM Usuarios
            WHERE Correo = :correo
        """),
        {"correo": correo}
    ).first()

    if correo_existente is not None:

        raise HTTPException(
            status_code=409,
            detail="Este correo ya está registrado."
        )


    # =========================================
    # 20. COMPROBAR SI LA MATRÍCULA YA EXISTE
    # =========================================

    matricula_existente = db.execute(
        text("""
            SELECT EstudianteID
            FROM Estudiantes
            WHERE Matricula = :matricula
        """),
        {"matricula": matricula}
    ).first()

    if matricula_existente is not None:

        raise HTTPException(
            status_code=409,
            detail="Esta matrícula ya está registrada."
        )


    # =========================================
    # 21. PROTEGER LA CONTRASEÑA
    # =========================================

    contrasena_hash = password_hash.hash(
        datos.contrasena
    )


    # =========================================
    # 22. REGISTRAR AL USUARIO Y AL ESTUDIANTE
    # =========================================

    try:

        # Crear la cuenta en la tabla Usuarios.
        # La verificación del correo es simulada
        # exclusivamente para nuestra demo.

        usuario_id = db.execute(
            text("""
                INSERT INTO Usuarios (
                    Nombre,
                    Correo,
                    ContrasenaHash,
                    Rol,
                    CorreoVerificado,
                    Activo
                )

                OUTPUT INSERTED.UsuarioID

                VALUES (
                    :nombre,
                    :correo,
                    :contrasena_hash,
                    'Estudiante',
                    1,
                    1
                )
            """),
            {
                "nombre": nombre,
                "correo": correo,
                "contrasena_hash": contrasena_hash
            }
        ).scalar_one()


        # Crear el registro académico asociado
        # con la cuenta que acabamos de generar.

        estudiante_id = db.execute(
            text("""
                INSERT INTO Estudiantes (
                    UsuarioID,
                    Matricula,
                    Carrera,
                    Institucion
                )

                OUTPUT INSERTED.EstudianteID

                VALUES (
                    :usuario_id,
                    :matricula,
                    :carrera,
                    :institucion
                )
            """),
            {
                "usuario_id": usuario_id,
                "matricula": matricula,
                "carrera": carrera,
                "institucion": (
                    "Instituto Tecnológico "
                    "de Aguascalientes"
                )
            }
        ).scalar_one()


        # Confirmar ambos registros.

        db.commit()


    # =========================================
    # 23. CONTROLAR POSIBLES ERRORES
    # =========================================

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail=(
                "No fue posible registrar la cuenta "
                "por un conflicto con los datos."
            )
        )

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No fue posible completar el registro."
        )


    # =========================================
    # 24. DEVOLVER LA RESPUESTA DEL REGISTRO
    # =========================================

    return RespuestaRegistro(
        mensaje="Cuenta registrada correctamente.",
        usuario_id=usuario_id,
        estudiante_id=estudiante_id,
        nombre=nombre,
        matricula=matricula,
        correo=correo,
        carrera=carrera,
        correo_verificado=True
    )