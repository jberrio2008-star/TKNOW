# 🚀 TIKNOVU - Guía de Inicio Rápido

## Inicio Rápido

### 1. Instalar Dependencias
```bash
npm install
```

### 2. Iniciar la Aplicación
```bash
npm start
```

La aplicación se abrirá en `http://localhost:3000`

### 3. Ver TIKNOVU
- Bienvenida en la página principal
- Explora los 7 planetas
- Colecciona mascotas
- Gana experiencia respondiendo preguntas

## 📂 Estructura de Carpetas

### Componentes Principales
```
src/
├── components/
│   ├── planets/PlanetsExplorer.js     ← Explora los 7 planetas
│   ├── mascots/MascotsCollection.js   ← Tu colección de mascotas
│   ├── amulets/AmuletInventory.js     ← Tus amuletos mágicos
│   ├── ui/QuestionCard.js             ← Preguntas interactivas
│   └── ui/TournamentRanking.js        ← Rankings y competencia
├── pages/
│   ├── HomePage.js                    ← Página principal
│   └── LearningPage.js                ← Desafíos educativos
└── styles/                            ← Todos los estilos CSS
```

### Datos y Utilidades
```
src/
└── utils/
    ├── planets.js                ← Datos de planetas
    ├── mascots.js                ← Datos de mascotas
    ├── amulets.js                ← Datos de amuletos
    ├── achievements.js           ← Datos de logros
    └── gamification.js           ← Funciones de gamificación
```

### Hooks Personalizados
```
src/
└── hooks/
    ├── useUserProgress.js        ← Gestión de progreso del usuario
    └── useLocalStorage.js        ← Almacenamiento en navegador
```

## 🎮 Cómo Usar TIKNOVU

### Explorar Planetas
1. Haz clic en "🌌 Planetas" en la barra de navegación
2. Verás los 7 planetas temáticos
3. Haz clic en cualquier planeta para ver detalles
4. Haz clic en "Explorar Planeta" para empezar desafíos

### Coleccionar Mascotas
1. Haz clic en "👽 Mascotas" en la barra de navegación
2. Verás tus 7 mascotas espaciales
3. Cada mascota sube de nivel mientras aprendes
4. Desbloquea habilidades completando desafíos

### Usar Amuletos
1. Haz clic en "💎 Amuletos" en la barra de navegación
2. Verás tu inventario de amuletos mágicos
3. Los amuletos raros son más poderosos
4. Úsalos durante los desafíos para obtener ventajas

### Responder Preguntas
1. En cualquier desafío, verás una pregunta
2. Selecciona la respuesta correcta
3. Recibe XP y monedas según dificultad
4. Tu mascota celebra tus éxitos

## 📊 Sistema de Progreso

### Experiencia (XP)
- **Muy Fácil**: +10 XP
- **Fácil**: +25 XP
- **Medio**: +50 XP
- **Difícil**: +100 XP
- **Muy Difícil**: +150 XP

### Monedas
- **Muy Fácil**: +5 monedas
- **Fácil**: +12 monedas
- **Medio**: +25 monedas
- **Difícil**: +50 monedas
- **Muy Difícil**: +75 monedas

### Niveles
Cada nivel requiere más XP:
- Nivel 1-2: 1,100 XP
- Nivel 3-4: 2,200 XP
- Nivel 5-10: 6,000-20,000 XP

### Rachas
- Mantén tu racha visitando todos los días
- 7 días = 🔥 Racha Semanal
- 30 días = ⭐ Racha Mensual
- 365 días = 🏆 Leyenda Eternal

## 🏆 Logros Disponibles

### Por Planeta
- Matemático (10 preguntas de MATHION)
- Científico (10 preguntas de NOVA)
- Historiador (10 preguntas de CHRONOS)
- Biólogo (10 preguntas de GAIA)
- Lingüista (10 preguntas de LINGUA)
- Geógrafo (10 preguntas de ATLAS)

### Por Hito
- Primeros Pasos (1ª pregunta correcta)
- Nivel 10
- Nivel 25
- Coleccionista (todas las mascotas)

### Por Racha
- Racha Semanal (7 días)
- Racha Mensual (30 días)

## 💾 Guardando Progreso

### Automático (localStorage)
Tu progreso se guarda automáticamente en el navegador.

### Manual (Firebase)
Si tienes configurado Firebase, tu progreso también se sincroniza en la nube.

## ⚙️ Configuración

### Variables de Entorno
Crea un archivo `.env` en la raíz:
```
REACT_APP_FIREBASE_API_KEY=tu_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=tu_auth_domain
REACT_APP_FIREBASE_DATABASE_URL=tu_database_url
```

### Temas
Actualmente, TIKNOVU usa el tema "TKNOW" por defecto (púrpura).

## 🎨 Personalización

### Cambiar Colores Principales
Edita en `src/styles/global.css`:
```css
:root {
  --color-primary: #667eea;
  --color-secondary: #764ba2;
  --color-accent: #FFD700;
}
```

### Agregar Nuevos Planetas
Edita `src/utils/planets.js` y agrega:
```javascript
{
  id: 'nuevo-planeta',
  name: 'NOMBRE',
  description: 'Descripción',
  emoji: '🌟',
  color: '#XXXXXX',
  topics: ['tema1', 'tema2']
}
```

### Agregar Nuevas Preguntas
Crea un archivo `src/data/questions.js`:
```javascript
export const QUESTIONS = [
  {
    text: 'pregunta',
    planet: 'mathion',
    difficulty: 'Fácil',
    options: [...],
    correct: 'respuesta'
  }
]
```

## 🐛 Solución de Problemas

### Las mascotas no aparecen
- Limpia el caché del navegador
- Abre las developer tools (F12)
- Verifica la consola por errores

### El progreso no se guarda
- Asegúrate que localStorage está habilitado
- En navegadores privados, los datos se pierden al cerrar
- Comprueba que Firebase está configurado correctamente

### Las animaciones están lentas
- Desactiva extensiones del navegador
- Actualiza el navegador a la última versión
- Verifica el uso de CPU/GPU

## 📱 Dispositivos Soportados

### Desktop
- Chrome, Firefox, Safari, Edge (última versión)
- Resolución mínima: 768px

### Tablet
- iPad, Android tablets
- Optimizado para 768px-1024px

### Mobile
- iPhone, Android phones
- Optimizado para 320px-768px

## 🔗 Enlaces Útiles

- [React Documentation](https://react.dev)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Poppins Font](https://fonts.google.com/specimen/Poppins)

## 📞 Soporte

Si encuentras problemas:
1. Revisa este documento
2. Consulta la especificación técnica
3. Abre una issue en el repositorio

## 🎯 Próximos Pasos

Después de instalar TIKNOVU:
1. Explora la interfaz
2. Responde algunas preguntas
3. Recopila mascotas
4. Sube de nivel
5. Desbloquea logros
6. ¡Comparte tu progreso!

---

**¡Bienvenido a TIKNOVU! 🚀🌌**

Juega. Aprende. Explora.
