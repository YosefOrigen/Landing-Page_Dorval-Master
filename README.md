# DORVAL MASTER SERVICES GROUP

Sitio corporativo bilingüe servido como Cloudflare Worker con archivos estáticos. La web no guarda los datos en una hoja de cálculo ni en una base de datos: el formulario prepara el mensaje y abre WhatsApp con la información para que la persona revise y pulse **Enviar**.

## Despliegue en Cloudflare Workers

El repositorio está preparado para Workers Builds y el comando `npx wrangler deploy`. `wrangler.jsonc` publica los archivos de `public/` y el Worker sirve esos archivos usando el binding `ASSETS`.

En **Workers & Pages → landing-page-dorval-master → Settings → Build**, usa la rama `main`, deja vacío el comando de compilación y configura `npx wrangler deploy` como comando de despliegue. La raíz del repositorio es la raíz del proyecto.

## Envío del formulario por WhatsApp

Al completar el formulario, la web abre un chat con el número de DORVAL y un mensaje que incluye nombre, WhatsApp, correo, tipo de propiedad, objetivo, zona, presupuesto y plazo. La persona debe revisar el texto y pulsar **Enviar** en WhatsApp; la página no puede enviar mensajes en nombre de la persona.

El destino configurado es `1809-265-0215`. Para cambiarlo, actualiza `whatsappNumber` en `public/script.js` y los enlaces de contacto en `public/index.html`.

No se conecta Google Sheets, Excel, Power Automate ni otro almacenamiento. Si el navegador bloquea la ventana emergente, el formulario muestra un enlace para abrir WhatsApp manualmente.

## Contacto

- WhatsApp: `1809-265-0215`
- Correo: `Ventasdorvalmaster@gmail.com`

El formulario requiere nombre, WhatsApp y consentimiento. El correo electrónico es opcional.

## Personalización

Los archivos públicos están en `public/` y el Worker en `src/index.js`. El logo proporcionado está incluido. Antes de publicar, sustituye las imágenes de muestra por recursos autorizados y actualiza servicios, proyectos, políticas y redes sociales con datos confirmados.

## Asistente Dorval Master (chat)

Botón flotante abajo a la derecha (reemplaza al de WhatsApp) con menús, voz y selector ES/EN.

- `public/asistente.js` y `public/asistente.css`: el chat. Se carga desde `public/mejoras.js` en todas las páginas.
- `public/asistente-datos.json`: propiedades, precios y datos de la empresa. **Si cambia una propiedad, actualízala aquí también.**
- `src/index.js` (`/api/asistente`): preguntas libres con Workers AI (binding `AI` en `wrangler.jsonc`, plan gratis de 10,000 neurons al día). Si la cuota se agota o la IA falla, el chat sigue con el menú y WhatsApp.
- Voz: usa la del navegador (gratis). El micrófono funciona en Chrome, Edge y Safari; en Firefox solo se escribe.
