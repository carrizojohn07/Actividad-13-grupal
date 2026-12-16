// En local y en Render el front y la API estan en el mismo servidor, por eso la ruta es relativa
const API_URL = '/tareas';

// escapa texto antes de meterlo en el HTML (evita que un dato con < > rompa la pagina)
const esc = (texto) => String(texto ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// ---------- imgBB ----------
let imgbbKey = '';

// la api key vive en el .env del servidor y se pide una sola vez
const obtenerKeyImgBB = async () => {
    if (imgbbKey) return imgbbKey;
    try {
        const res = await fetch('/api/config');
        if (res.ok) {
            const config = await res.json();
            imgbbKey = config.imgbbApiKey || '';
        }
    } catch (error) {
        console.error('No se pudo obtener la key de imgBB:', error);
    }
    return imgbbKey;
};

// sube la imagen a imgBB y devuelve la URL (o null si falla)
const subirImg = async (archivo) => {
    try {
        const key = await obtenerKeyImgBB();
        const formData = new FormData();
        formData.append('image', archivo);

        const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
            method: 'POST',
            body: formData
        });
        const data = await res.json();

        return data.success ? data.data.url : null;
    } catch (error) {
        console.error('Error al subir la imagen:', error);
        return null;
    }
};

// ---------- CRUD ----------
const plantillaTarea = (t) => `
    <div class="tarea">
        ${t.imagen ? `<img class="tarea-img" src="${esc(t.imagen)}" alt="${esc(t.tarea)}">` : ''}
        <div class="info">
            <h3>${esc(t.tarea)}</h3>
            <p><strong>Tipo:</strong> ${esc(t.tipo)}</p>
            <p><strong>Fecha:</strong> ${esc(t.fecha)}</p>
            <p><strong>Descripción:</strong> ${esc(t.descripcion)}</p>
            <p><strong>Ubicación:</strong> ${esc(t.ubicacion)}</p>
        </div>
        <div class="botones">
            <button class="boton-modificar" data-id="${t.id}">Modificar</button>
            <button class="boton-eliminar" data-id="${t.id}">Eliminar</button>
        </div>
    </div>
`;

const pintarTareas = (tareas, mensajeVacio) => {
    const cont = document.querySelector('#listadoTareas');
    if (!Array.isArray(tareas) || tareas.length === 0) {
        cont.innerHTML = `<p>${mensajeVacio}</p>`;
        return;
    }
    cont.innerHTML = tareas.map(plantillaTarea).join('');
};

// GET /tareas  ->  lista completa
const mostrarTareas = async () => {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) {
            pintarTareas([], 'No hay tareas registradas');
            return;
        }
        pintarTareas(await res.json(), 'No hay tareas registradas');
    } catch (error) {
        console.error('Error al cargar las tareas:', error);
        document.querySelector('#listadoTareas').innerHTML = '<p>Error al cargar las tareas</p>';
    }
};

// GET /tareas/buscar?tarea=&tipo=&fecha=&id=&ubicacion=  (solo se mandan los filtros completados)
const buscarTareas = async (filtros) => {
    try {
        const url = new URL(`${API_URL}/buscar`, window.location.origin);
        Object.entries(filtros).forEach(([clave, valor]) => {
            if (valor) url.searchParams.append(clave, valor);
        });

        const res = await fetch(url);
        if (!res.ok) {
            pintarTareas([], 'Error al buscar tareas');
            return;
        }
        pintarTareas(await res.json(), 'No se encontraron tareas con esos filtros');
    } catch (error) {
        console.error('Error al buscar tareas:', error);
        document.querySelector('#listadoTareas').innerHTML = '<p>Error al buscar tareas</p>';
    }
};

// POST /tareas  ->  true si se guardo
const agregarTarea = async (nuevaTarea) => {
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(nuevaTarea)
        });
        return res.ok;
    } catch (error) {
        console.error('Error al agregar la tarea:', error);
        return false;
    }
};

// GET /tareas/:id  ->  carga los datos en el formulario de modificar
const cargarFormModificar = async (id) => {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        if (!res.ok) {
            alert('No se pudo cargar la tarea');
            return;
        }
        const t = await res.json();

        const form = document.querySelector('#form-modificar');
        form.querySelector('#titulo-modificar').textContent = `Modificar tarea: ${t.tarea}`;
        form.clave.value = t.id;
        form.tarea.value = t.tarea;
        form.tipo.value = t.tipo;
        form.fecha.value = t.fecha;
        form.descripcion.value = t.descripcion;
        form.ubicacion.value = t.ubicacion;
        form.imagenActual.value = t.imagen || '';

        const preview = form.querySelector('#preview-modificar');
        if (t.imagen) {
            preview.src = t.imagen;
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }
        form.style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error al cargar la tarea:', error);
        alert('Error al cargar la tarea');
    }
};

// PUT /tareas/:id  ->  true si se actualizo
const modificarTarea = async (id, datos) => {
    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(datos)
        });
        return res.ok;
    } catch (error) {
        console.error('Error al modificar la tarea:', error);
        return false;
    }
};

// DELETE /tareas/:id
const eliminarTarea = async (id) => {
    if (!confirm('¿Está seguro de que desea eliminar este registro?')) {
        return;
    }
    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            alert('No se pudo eliminar la tarea');
            return;
        }
        await mostrarTareas();
    } catch (error) {
        console.error('Error al eliminar la tarea:', error);
        alert('Error al eliminar la tarea');
    }
};
