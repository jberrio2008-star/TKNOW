# TKNOW

TKNOW es una app educativa en React donde el usuario avanza por una galaxia de retos cortos, gana monedas, compra ayudas y desbloquea logros.

## Funciones

- Inicio como invitado o perfil tipo Google.
- Intro animada con meteoros y planeta.
- Mapa con 6 niveles de ciencia, naturaleza, energía y lógica.
- Vidas, monedas, pistas, escudos y bonus de XP.
- Tienda espacial para comprar ayudas.
- Logros dinámicos según progreso, XP, monedas y vidas.
- Progreso guardado en `localStorage`.
- Torneos rápidos con rivales IA y tabla de posiciones.
- IA local que recomienda temas y genera actividades según desempeño.
- Rachas de aciertos, mascota de apoyo y recompensas.
- Modo creador con vidas y monedas infinitas.
- Calendario con hora en vivo, eventos y notificaciones.
- Chat para preguntarle cosas a la IA TKNOW.
- Estadísticas con tabla, entradas al juego, sesiones, rachas y diagrama telaraña.
- Base de datos local por perfil: correo, invitado o creador.

## Scripts

```bash
npm start
```

Inicia el servidor de desarrollo en `http://localhost:3000`.

```bash
npm test
```

Ejecuta las pruebas.

```bash
npm run build
```

Genera la versión optimizada para producción.

## Estructura Principal

- `src/App.js`: lógica y pantallas de la app.
- `src/App.css`: diseño visual, animaciones y responsive.
- `src/App.test.js`: prueba básica de render.
- `public/`: archivos estáticos de Create React App.
