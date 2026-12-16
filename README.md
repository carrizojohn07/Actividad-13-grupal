# Actividad 13 - Deploy: Agenda de Tareas (Node.js, Express, MySQL, imgBB, Clever Cloud y Render)

Es la actividad 12 lista para publicar, con diseño **responsive**.

- Base de datos MySQL en **Clever Cloud**
- Servidor (API + front) en **Render**
- Imágenes en **imgBB**

## Paso a paso del deploy

### 1) Base de datos en Clever Cloud
1. Crear una cuenta en https://www.clever-cloud.com y crear un **add-on MySQL** (plan gratuito DEV).
2. En el panel del add-on copiar: Host, Database name, User, Password y Port.
3. Importar la tabla: abrir el **phpMyAdmin** del add-on (botón en el panel) y ejecutar el contenido de
   `db/agenda_tareas_clever.sql` (es el mismo SQL pero sin `CREATE DATABASE`, porque en Clever Cloud la base ya
   viene creada con un nombre propio). El archivo `db/agenda_tareas.sql` es para XAMPP local.

### 2) Subir el código a GitHub
`node_modules` y `.env` no se suben (ya están en el `.gitignore`).

### 3) Servidor en Render
1. https://render.com → **New + → Web Service** → conectar el repositorio.
2. Configuración:
   - Runtime: **Node**
   - Build Command: `npm install`
   - Start Command: `npm start`
3. En **Environment** cargar las variables con los datos de Clever Cloud:

| Variable | Valor |
|---|---|
| `MYSQL_ADDON_HOST` | host del add-on |
| `MYSQL_ADDON_DB` | nombre de la base |
| `MYSQL_ADDON_USER` | usuario |
| `MYSQL_ADDON_PASSWORD` | contraseña |
| `MYSQL_ADDON_PORT` | puerto (3306) |
| `IMGBB_API_KEY` | tu API key de imgBB |

   (`PORT` lo pone Render solo.)
4. **Deploy**. El link `https://<nombre>.onrender.com` es el que se entrega.

> El plan gratuito de Render se "duerme" tras unos minutos sin uso: la primera visita puede tardar ~1 minuto.

## Responsive
El CSS tiene media queries (al final de `public/estilos.css`): en pantallas de hasta 600px las tarjetas pasan a
columna, la imagen ocupa todo el ancho y los botones se agrandan para tocarlos fácil.

## Correrlo en local
`npm install` → copiar `.env.example` como `.env` → `npm run dev` → http://localhost:3000
