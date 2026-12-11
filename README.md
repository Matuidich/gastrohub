# GastroHub

Proyecto final de Tecnologías Web II (SIS-215). GastroHub permite consultar una carta de restaurante en bolivianos y gestionar categorías, platos y pedidos por mesa. Usa React, TypeScript y Vite en el navegador, Express en la API y MySQL o MariaDB para la persistencia. DummyJSON se utiliza para las cuentas de demostración.

## 1. Base de datos en XAMPP

1. Inicia **Apache** y **MySQL** desde el panel de XAMPP. Apache sirve phpMyAdmin. Express se inicia por separado.
2. Abre `http://localhost/phpmyadmin/`, elige **Importar** en el servidor y selecciona [backend/database/gastrohub.sql](backend/database/gastrohub.sql) con codificación UTF-8. El script crea `gastrohub`, cuatro tablas y datos para la demostración.
3. En phpMyAdmin abre `gastrohub` y comprueba las tablas `categories`, `dishes`, `orders` y `order_items`. La instalación inicial incluye cuatro categorías, seis platos y un pedido de mesa 4 por Bs 175,00.

Si otro servidor ocupa el puerto 3306, configura XAMPP y phpMyAdmin para usar un puerto libre. Indica ese mismo puerto en `DB_PORT`. Usa el script de datos iniciales al preparar una base de demostración, ya que una nueva importación puede volver a insertar ejemplos que se hayan eliminado.

## 2. Backend Express

Usa Node.js 22.12 o posterior. Desde PowerShell, en la raíz del proyecto:

```powershell
Copy-Item backend/.env.example backend/.env -ErrorAction Stop
npm.cmd --prefix backend ci
npm.cmd --prefix backend start
```

Copia el archivo de ejemplo solo en la configuración inicial. Edita `backend/.env` con los parámetros de tu instalación. `DB_USER=root` y `DB_PASSWORD=` corresponden a una instalación local que usa el usuario root sin contraseña. Si configuraste un usuario de aplicación, usa su nombre y contraseña. El usuario de ejecución necesita permisos `SELECT`, `INSERT`, `UPDATE` y `DELETE` en `gastrohub`. La creación inicial se realiza con una cuenta que pueda importar el esquema.

Comprueba `http://localhost:3001/api/health`. La respuesta esperada es `{"status":"ok","database":"connected"}`. Para recarga automática durante el desarrollo puedes usar `npm.cmd --prefix backend run dev`.

## 3. Frontend React

En una segunda terminal, desde la raíz:

```powershell
Copy-Item .env.example .env -ErrorAction Stop
npm.cmd ci
npm.cmd run dev
```

Abre la URL que imprime Vite, normalmente `http://localhost:5173`. `VITE_API_URL` debe apuntar a la API e incluir el sufijo `/api`. Si cambias el puerto del frontend, añade su origen a `CORS_ORIGINS` en el backend y reinícialo. Los archivos `.env` son locales y están ignorados. Las variables `VITE_*` son visibles en el navegador.

### Cuentas y permisos

- Para la defensa usa las cuentas de demostración **emilys** (administración) y **oliviaw** (consulta). Busca sus credenciales públicas en el [directorio de usuarios de DummyJSON](https://dummyjson.com/users?limit=0&select=username,password,role) y sigue el flujo de la [documentación de autenticación](https://dummyjson.com/docs/auth).
- El login obtiene un JWT de DummyJSON. React guarda el token de acceso para restaurar la sesión. Express consulta `/auth/me` de DummyJSON y deriva el rol del perfil verificado en cada petición protegida.
- El rol `admin` puede crear, editar y eliminar registros. Los otros perfiles se muestran como `guest` y solo pueden consultar la carta y los pedidos de demostración. Los pedidos se identifican por mesa, sin datos de clientes.

## 4. API y responsabilidades

| Recurso | Lectura | Escritura administrativa |
| --- | --- | --- |
| `/api/health` | `GET` público | |
| `/api/auth/me` | `GET` con JWT | |
| `/api/categories` | `GET /`, `GET /:id` | `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/dishes` | `GET /`, `GET /:id` | `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/orders` | `GET /`, `GET /:id` | `POST /`, `PUT /:id`, `DELETE /:id` |

Los recursos de negocio requieren `Authorization: Bearer <accessToken>`. La API responde con `{ "message": "…" }` ante errores. Los códigos principales son 400 para validación, 401 para sesión inválida, 403 para permisos, 404 para un recurso inexistente y 409 para conflictos de datos.

- `backend/src/app.js` registra Express, CORS, el middleware y las rutas. `auth.js` comprueba los JWT y los permisos. `database.js` configura el pool y las transacciones. `validation.js` y `errors.js` unifican las validaciones y las respuestas.
- `backend/src/routes/catalog.js` administra platos y categorías. Una categoría con platos o un plato incluido en un pedido conserva su relación. Puedes mover los platos de categoría o marcar un plato como agotado.
- `backend/src/routes/orders.js` crea el pedido y sus líneas en una sola transacción. Un pedido se registra con `{ "tableNumber": 7, "items": [{ "dishId": 1, "quantity": 2 }] }`. MariaDB calcula los subtotales con el precio vigente al registrar cada línea. El pedido conserva ese precio si luego cambia en la carta.
- El pedido nace pendiente. Mientras está pendiente se pueden editar mesa y cantidades con `PUT` y `status: "pending"`. Los cambios de estado usan `PUT` con `status`. Los recorridos disponibles son pendiente → en preparación → entregado, o pendiente/en preparación → cancelado.
- `src/services/` concentra las llamadas a la API. `src/context/` administra la sesión y las cargas. Las pantallas de `src/pages/` usan los formularios y las tarjetas de `src/components/`. `PageMetadata.tsx` actualiza título, descripción y Open Graph en la navegación.

## 5. Comprobación para la defensa

1. Como administrador, crea una categoría y un plato con precio y disponibilidad. Recarga la página y comprueba que el plato conserva su ID y que aparece en el menú.
2. Registra un pedido con dos unidades del plato. Comprueba el total, cambia el precio en la carta y verifica que el pedido conserva su precio original. Cambia el pedido a **En preparación** y después a **Entregado**.
3. Cierra sesión y entra como invitado. Comprueba filtros, precios y pedidos. Visita directamente `/admin` y comprueba la redirección al menú.
4. Reduce la ventana a un ancho móvil y navega con teclado. Comprueba el enlace **Saltar al contenido**, los campos de formulario, la navegación y el desplazamiento de la tabla.
5. Ejecuta los comandos de verificación desde la raíz.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

## 6. Desplegar en GitHub, Railway y Vercel

Usa Vercel Hobby para el proyecto académico y Railway Free o su prueba gratuita. Consulta el crédito disponible en Railway. Al agotarse la cuota, el backend y MySQL pueden quedar pausados. Si tu cuenta está en *Limited Trial*, verifica GitHub en Railway, porque Express necesita acceso HTTPS saliente a `dummyjson.com` para validar los JWT. Usa únicamente datos de demostración con las cuentas públicas de DummyJSON. [Railway Free y Trial](https://docs.railway.com/pricing/free-plan) · [Vercel Hobby](https://vercel.com/docs/plans/hobby)

### 6.1. GitHub

1. En tu cuenta personal de GitHub, crea un repositorio privado y vacío, sin inicializar README, licencia ni `.gitignore`. Conecta esa misma cuenta a Vercel para importar el repositorio al proyecto Hobby. [GitHub](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) · [Vercel y Git](https://vercel.com/docs/git)
2. Desde la raíz de GastroHub, inicializa Git si el proyecto todavía no tiene repositorio local. Revisa la lista preparada antes de confirmar. Deben aparecer los dos `.env.example`, los archivos de bloqueo y las imágenes. Los `.env`, `node_modules` y los archivos con credenciales deben quedar fuera.

   ```powershell
   git init -b main
   git add -- .gitignore .env.example README.md package.json package-lock.json index.html vite.config.ts vercel.json eslint.config.js 'tsconfig*.json' src public backend/.env.example backend/package.json backend/package-lock.json backend/railway.toml backend/src backend/database/gastrohub.sql
   git diff --cached --name-only
   git check-ignore .env backend/.env node_modules backend/node_modules
   git commit -m "Preparar GastroHub para Vercel y Railway"
   git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
   git push -u origin main
   ```

### 6.2. Railway — MySQL y Express

1. Crea un proyecto vacío en Railway. En el entorno `production`, usa **New → Database → Add MySQL** y conserva el servicio con nombre `MySQL` y su volumen. La plantilla usa MySQL y expone las variables de conexión dentro del proyecto. [MySQL en Railway](https://docs.railway.com/databases/mysql)
2. Instala la [CLI oficial de Railway](https://docs.railway.com/cli) si aún no la tienes. Desde PowerShell, añade el cliente MySQL de tu instalación al `PATH` de esa sesión y conecta el cliente a Railway por SSH. En `railway link`, elige el proyecto y el entorno `production`. Autoriza tu clave SSH en Railway si la CLI lo solicita. [Conexión a MySQL por SSH](https://docs.railway.com/cli/connect)

   ```powershell
   $env:Path = "C:\Program Files\MySQL\MySQL Server 9.2\bin;$env:Path"
   railway login
   railway link
   railway connect MySQL --ssh
   ```

3. En el indicador `mysql>` de Railway, importa el mismo archivo SQL que usa XAMPP. Cambia la ruta si moviste el proyecto. El archivo crea `gastrohub` aunque el esquema inicial de la plantilla tenga otro nombre. La primera importación deja cuatro categorías, seis platos y un pedido de ejemplo.

   ```sql
   source M:/TECHWEB-2/trabajoFinal/restaurante-app/backend/database/gastrohub.sql
   SELECT VERSION();
   USE gastrohub;
   SHOW TABLES;
   SELECT COUNT(*) FROM dishes;
   SELECT COUNT(*) FROM orders;
   exit
   ```

4. En el mismo proyecto y entorno, agrega un servicio desde **GitHub Repo**, selecciona tu repositorio y la rama `main`. En **Settings**, configura **Root Directory** como `/backend` y **Config File Path** como `/backend/railway.toml`. El archivo ejecuta `npm start` y comprueba `/api/health` al desplegar. [Directorio raíz en Railway](https://docs.railway.com/builds/build-configuration) · [Healthchecks](https://docs.railway.com/deployments/healthchecks)
5. En **Variables** del servicio Express, añade estas variables. Las expresiones `${{MySQL.…}}` son referencias de Railway y usan la red privada del proyecto. Deja que Railway inyecte `PORT`. Express detecta Railway y escucha en `0.0.0.0`. [Variables](https://docs.railway.com/variables) · [Host y puerto](https://docs.railway.com/networking/troubleshooting/application-failed-to-respond)

   ```dotenv
   NODE_ENV=production
   DB_HOST=${{MySQL.RAILWAY_PRIVATE_DOMAIN}}
   DB_PORT=${{MySQL.MYSQLPORT}}
   DB_USER=${{MySQL.MYSQLUSER}}
   DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   DB_NAME=gastrohub
   ```

6. Aplica los cambios y despliega Express. En **Settings → Networking → Public Networking**, usa **Generate Domain** para Express. Copia la URL HTTPS `*.up.railway.app` y abre `/api/health` en ese dominio. Debe devolver `{"status":"ok","database":"connected"}`. La base de datos puede permanecer en la red privada. [Dominios de Railway](https://docs.railway.com/networking/domains/working-with-domains)

### 6.3. Vercel — frontend y CORS

1. En Vercel, elige **Add New → Project** e importa el repositorio de tu cuenta personal. Usa la raíz del repositorio, el preset **Vite** y Node.js **24.x**. [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [Versiones de Node.js](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
2. En las variables de **Production**, configura `VITE_API_URL=https://TU-API.up.railway.app/api` con el dominio asignado a Express. Si ya tienes el dominio definitivo de Vercel, configura `VITE_SITE_URL=https://TU-FRONTEND.vercel.app` para la URL canónica y Open Graph. Los valores `VITE_*` forman parte del frontend compilado. Mantén activa la opción **Automatically expose System Environment Variables** para que la compilación identifique el entorno de producción. [Variables de Vercel](https://vercel.com/docs/environment-variables) · [Variables de sistema](https://vercel.com/docs/environment-variables/system-environment-variables)
3. Pulsa **Deploy**. `vercel.json` instala con `npm ci`, ejecuta `npm run build`, publica `dist` y entrega `index.html` en las rutas de React Router. Copia el dominio de producción que aparece en **Domains**. Si acabas de conocerlo, añade `VITE_SITE_URL` y vuelve a desplegar para incorporarlo a la compilación. [Configuración de Vercel](https://vercel.com/docs/project-configuration/vercel-json)
4. Vuelve a **Railway → Express → Variables** y agrega `CORS_ORIGINS=https://TU-FRONTEND.vercel.app` con el dominio real, sin rutas. Aplica los cambios y vuelve a desplegar Express. Para autorizar otro dominio propio, agrega su origen exacto separado por coma.
5. En Vercel, comprueba la portada, `/login` y la recarga directa de `/menu`, `/pedidos` y `/admin/categorias` con la cuenta que corresponda. Confirma que las imágenes de la portada y del menú se ven y que el invitado conserva sus permisos. Para probar persistencia, crea un plato de demostración en Railway y recarga el menú.

Desde PowerShell puedes comprobar el healthcheck, CORS y el tipo de contenido de una imagen. Sustituye los dos dominios de ejemplo.

```powershell
$gastrohubApi = 'https://TU-API.up.railway.app'
$gastrohubWeb = 'https://TU-FRONTEND.vercel.app'
Invoke-RestMethod "$gastrohubApi/api/health"
curl.exe -i -X OPTIONS "$gastrohubApi/api/dishes" -H "Origin: $gastrohubWeb" -H "Access-Control-Request-Method: GET" -H "Access-Control-Request-Headers: authorization"
curl.exe -I "$gastrohubWeb/images/bife-a-la-brasa-768.webp"
curl.exe -I "$gastrohubWeb/admin/categorias"
```

Espera `204` en la solicitud CORS con `Access-Control-Allow-Origin` igual al dominio de Vercel, `200` con `image/webp` para la imagen y `200` con `text/html` para la ruta. Sigue usando los `.env` de las secciones 2 y 3 con XAMPP. Railway y Vercel toman sus variables de sus propios paneles y la importación de Railway usa los datos de demostración incluidos en el SQL.

## Imágenes

La portada `public/images/bife-a-la-brasa.jpg` se generó con ImageGen. Las otras cinco fotos del menú se tomaron del [catálogo de recetas de DummyJSON](https://dummyjson.com/docs/recipes) y están incluidas como archivos locales.
