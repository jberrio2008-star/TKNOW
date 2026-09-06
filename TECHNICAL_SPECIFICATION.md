# 🔧 TIKNOVU - Especificación Técnica

## Arquitectura General

```
┌─────────────────────────────────────────┐
│          App.js (Raíz)                  │
└─────────────────────────────────────────┘
              │
        ┌─────┴─────┐
        │           │
    HomePage    OtherPages
        │
    ┌───┴───┬────────┬────────┐
    │       │        │        │
  Planets Mascots Gamification UI
```

## Gestión de Estado

### Sistema Local (useUserProgress + useLocalStorage)
```javascript
userData = {
  level: number,           // 1-100+
  totalXP: number,         // Total acumulado
  coins: number,           // Moneda virtual
  streakDays: number,      // Días consecutivos
  lastActivityDate: Date,  // Última actividad
  mascots: [],             // IDs de mascotas desbloqueadas
  amulets: {},             // { amuletId: quantity }
  achievements: [],        // IDs de logros desbloqueados
  planetsProgress: {},     // { planetId: progress% }
  questionsSolved: number, // Total de preguntas
  correctAnswers: number,  // Respuestas correctas
  totalTime: number        // Tiempo total estudiando
}
```

### Almacenamiento
- **localStorage**: `tiknovu-progress-v1`
- **Firebase (opcional)**: `firebaseRealtime.js`

## Flujo de Datos

### 1. Responder Pregunta
```
Usuario selecciona respuesta
    ↓
QuestionCard.onAnswer()
    ↓
¿Respuesta correcta?
    ├─ Sí: +50 XP, +25 monedas → RewardDisplay
    └─ No: +10 XP, +5 monedas
    ↓
recordAnswer(isCorrect)
    ↓
Actualizar useState en HomePage
    ↓
Guardar en localStorage
```

### 2. Subir de Nivel
```
totalXP >= requiredXPforLevel
    ↓
level++
    ↓
Verificar logros desbloqueados
    ↓
Mostrar notificación
    ↓
Guardar progreso
```

### 3. Mantener Racha
```
lastActivityDate == hoy - 1 día
    ├─ Sí: streakDays++
    └─ No: streakDays = 0
    ↓
if (streakDays % 7 === 0): Bonificación
if (streakDays % 30 === 0): Logro
    ↓
Guardar en userData
```

## Componentes Principales

### HomePage
```
┌─ Navbar
├─ Hero Banner (Bienvenida)
├─ Avatar Card (Perfil)
├─ XP Bar (Experiencia)
├─ Streak Counter (Racha)
├─ Achievements List (Logros)
└─ Tournament Ranking (Rankings)
```

### PlanetsExplorer
```
Grilla de 7 tarjetas (Cards)
    ├─ Nombre del planeta
    ├─ Descripción
    ├─ Icono emoji
    ├─ Barra de progreso
    └─ Click → Modal detalles
```

### MascotsCollection
```
Grilla de mascotas
    ├─ Avatar (emoji)
    ├─ Nombre y especialidad
    ├─ Nivel
    ├─ Experiencia de mascota
    ├─ Estadísticas (poder, defensa)
    └─ Botón "Ver Detalles"
```

### AmuletInventory
```
Grilla de amuletos
    ├─ Icono visual
    ├─ Cantidad disponible
    ├─ Nombre y efecto
    ├─ Rareza (badge)
    └─ Botón "Usar"
```

### QuestionCard
```
┌─ Header (Planeta, Dificultad)
├─ Pregunta
├─ 4 Opciones de respuesta
├─ [Click en opción]
├─ Feedback (Correcto/Incorrecto)
└─ Recompensa mostrada
```

## Cálculos de Gamificación

### XP por Dificultad
```javascript
const XP_MAP = {
  'Muy Fácil': 10,
  'Fácil': 25,
  'Medio': 50,
  'Difícil': 100,
  'Muy Difícil': 150
}
```

### Monedas por Dificultad
```javascript
const COINS_MAP = {
  'Muy Fácil': 5,
  'Fácil': 12,
  'Medio': 25,
  'Difícil': 50,
  'Muy Difícil': 75
}
```

### XP Requerido por Nivel
```javascript
requiredXP(level) = level * 1000 + level² * 100

// Ejemplo:
// Nivel 1 → 1100 XP
// Nivel 5 → 7500 XP
// Nivel 10 → 20000 XP
```

### Cálculo de Nivel
```javascript
totalXP = 15000
level 1: 0-1100 (1100 XP)
level 2: 1100-3300 (2200 XP)
level 3: 3300-6600 (3300 XP)
level 4: 6600-11100 (4500 XP)
level 5: 11100-17100 (6000 XP)
// Nivel actual: 4
```

## Sistema de Mascotas

### Evolución de Mascota
```
Nivel 1 (Base)
    ↓ +1000 XP
Nivel 2
    ↓ +1200 XP
Nivel 3
    ↓ +1500 XP
...
Nivel 20 (Máximo inicialmente)
```

### Estadísticas de Mascota
```javascript
mascot = {
  power: 70-90,      // Capacidad de aprendizaje
  defense: 65-75,    // Resistencia
  speed: number,     // Velocidad de respuesta
  magic: number      // Bonus especial
}
```

## Sistema de Logros

### Categorías
1. **Planetas**: Completar desafíos en cada planeta
2. **Rachas**: Mantener rachas diarias
3. **Niveles**: Alcanzar ciertos niveles
4. **Colecciones**: Desbloquear todas las mascotas
5. **Torneos**: Ganar competencias

### Desbloqueo de Logro
```javascript
achievement = {
  id: string,
  name: string,
  description: string,
  icon: emoji,
  xpReward: number,
  condition: object
}

// Ejemplo: Matemático
condition: {
  type: 'planet_questions',
  planet: 'mathion',
  count: 10
}
```

## Sistema de Amuletos

### Rareza y Drop Rate
```javascript
RARITY_RATES = {
  'común': 60%,        // Fácil obtener
  'raro': 25%,         // Promedio
  'épico': 12%,        // Difícil
  'legendario': 3%     // Muy raro
}
```

### Uso de Amuleto
```
Usuario selecciona amuleto
    ↓
¿Suficiente cantidad?
    ├─ Sí: Aplicar efecto → Disminuir cantidad
    └─ No: Mostrar alerta
    ↓
if (tiempo_activación === 1):
    Usar en siguiente pregunta
    Mostrar durante desafío
else if (tiempo_activación === 24):
    Efecto permanente por 24h
    Mostrar badge en interfaz
```

## Integración Firebase

### Sincronización
```javascript
// Guardar en Firebase
saveCloudProfile(userId, userData)

// Leer de Firebase
readCloudProfile(userId)

// Estado de conexión
getFirebaseStatus()
```

### Datos Sincronizados
- Perfil de usuario
- Progreso general
- Logros desbloqueados
- Mascotas coleccionadas
- Estadísticas globales

## Seguridad

### Validación
- Verificar que XP obtenido sea válido
- No permitir cambios directos de level
- Validar respuestas antes de procesar

### Protección
- Datos de usuario en localStorage (local)
- Datos en Firebase con reglas de seguridad
- Sesión con token de autenticación

## Performance

### Optimizaciones
- Usar useCallback para funciones
- Lazy loading de componentes
- Memoization de elementos costosos
- Reducir renders innecesarios

### Limitaciones
- Máximo 100 preguntas por sesión
- Animaciones sin hardware acceleration (CPU)
- Caché local de 24h

## Testing

### Pruebas Unitarias
```javascript
// gamification.js
test('calculateXP returns correct value', () => {
  expect(calculateXP('Fácil')).toBe(25);
});

// planets.js
test('getPlanetById returns correct planet', () => {
  const planet = getPlanetById('mathion');
  expect(planet.name).toBe('MATHION');
});
```

### Pruebas de Integración
- Flujo completo de pregunta
- Sincronización de datos
- Cambio de nivel
- Desbloqueo de logros

## Escalabilidad Futura

### Próximas Versiones
- Multiplayer en tiempo real
- Backend Node.js/Express
- Base de datos MongoDB
- Sistema de clanes
- Leaderboards globales
- Analytics y reportes

### API Endpoints (Futuro)
```
POST   /api/users/register
POST   /api/users/login
GET    /api/users/:id/profile
PUT    /api/users/:id/progress
GET    /api/questions/:planetId
POST   /api/questions/:id/answer
GET    /api/leaderboard
POST   /api/tournaments
```

---

**Versión**: 1.0
**Última actualización**: 2024
**Estado**: En desarrollo
