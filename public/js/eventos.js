document.addEventListener('DOMContentLoaded', () => {

    mostrarTareas();

    const formAgregar = document.querySelector('#form-agregar');
    const formBuscar = document.querySelector('#form-buscar');
    const formModificar = document.querySelector('#form-modificar');

    // ---------- abrir / cerrar formularios ----------
    document.querySelector('#boton-agregar').addEventListener('click', (e) => {
        e.preventDefault();
        formAgregar.style.display = 'block';
    });

    document.querySelector('#boton-buscar').addEventListener('click', (e) => {
        e.preventDefault();
        formBuscar.style.display = 'block';
    });

    document.querySelector('.boton-cerrar-formAgregar').addEventListener('click', (e) => {
        e.preventDefault();
        formAgregar.style.display = 'none';
    });

    document.querySelector('.boton-cerrar-formBuscar').addEventListener('click', (e) => {
        e.preventDefault();
        formBuscar.style.display = 'none';
    });

    document.querySelector('.boton-cerrar-formModif').addEventListener('click', (e) => {
        e.preventDefault();
        formModificar.style.display = 'none';
    });

    // ---------- botones Modificar / Eliminar de cada tarea (delegacion de eventos) ----------
    document.querySelector('#listadoTareas').addEventListener('click', (e) => {
        const boton = e.target.closest('button[data-id]');
        if (!boton) return;

        if (boton.classList.contains('boton-modificar')) {
            cargarFormModificar(boton.dataset.id);
        } else if (boton.classList.contains('boton-eliminar')) {
            eliminarTarea(boton.dataset.id);
        }
    });

    // ---------- AGREGAR ----------
    formAgregar.addEventListener('submit', async (e) => {
        e.preventDefault();

        try {
            // la imagen es opcional: si no eligen una, queda sin imagen
            const archivo = formAgregar.imagen.files[0];
            let imageUrl = null;

            if (archivo) {
                imageUrl = await subirImg(archivo);
                if (!imageUrl) {
                    alert('No se pudo subir la imagen');
                    return;
                }
            }

            const nuevaTarea = {
                tarea: formAgregar.tarea.value,
                tipo: formAgregar.tipo.value,
                fecha: formAgregar.fecha.value,
                descripcion: formAgregar.descripcion.value,
                ubicacion: formAgregar.ubicacion.value,
                imagen: imageUrl
            };

            const exito = await agregarTarea(nuevaTarea);

            if (exito) {
                formAgregar.reset();
                formAgregar.style.display = 'none';
                await mostrarTareas();
            } else {
                alert('No se pudo guardar la tarea');
            }
        } catch (error) {
            console.error('Error al agregar:', error);
            alert('Ocurrió un error al agregar la tarea');
        }
    });

    // ---------- BUSCAR (por tarea, tipo, fecha, número o ubicación) ----------
    formBuscar.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await buscarTareas({
                tarea: formBuscar.tarea.value.trim(),
                tipo: formBuscar.tipo.value.trim(),
                fecha: formBuscar.fecha.value,
                id: formBuscar.clave.value.trim(),
                ubicacion: formBuscar.ubicacion.value.trim()
            });
        } catch (error) {
            console.error('Error al buscar:', error);
        }
    });

    document.querySelector('#boton-filtros').addEventListener('click', async () => {
        formBuscar.reset();
        await mostrarTareas();
    });

    // ---------- MODIFICAR ----------
    formModificar.addEventListener('submit', async (e) => {
        e.preventDefault();

        try {
            // si eligió una imagen nueva la subimos, si no se mantiene la actual
            const archivo = formModificar.imagen.files[0];
            let imageUrl = formModificar.imagenActual.value || null;

            if (archivo) {
                imageUrl = await subirImg(archivo);
                if (!imageUrl) {
                    alert('No se pudo subir la imagen');
                    return;
                }
            }

            const datos = {
                tarea: formModificar.tarea.value,
                tipo: formModificar.tipo.value,
                fecha: formModificar.fecha.value,
                descripcion: formModificar.descripcion.value,
                ubicacion: formModificar.ubicacion.value,
                imagen: imageUrl
            };

            const exito = await modificarTarea(formModificar.clave.value, datos);

            if (exito) {
                formModificar.reset();
                formModificar.style.display = 'none';
                await mostrarTareas();
            } else {
                alert('No se pudo modificar la tarea');
            }
        } catch (error) {
            console.error('Error al modificar:', error);
            alert('Ocurrió un error al modificar la tarea');
        }
    });

});
