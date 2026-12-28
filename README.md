# El diario de hoy

Resumen diario de noticias, redactado con IA (Claude) a partir de las fuentes enlazadas en cada nota.

Para publicar una edición:

1. Agregar `ediciones/AAAA-MM-DD.md`.
2. Ejecutar `python3 publicar.py AAAA-MM-DD "Titular breve"`, que la valida y la registra en `ediciones.json`.
3. Hacer commit y push a `main`.

El sitio es estático: GitHub Pages lo sirve desde la raíz de `main`, sin compilación.
