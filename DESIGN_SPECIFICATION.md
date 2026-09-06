# 🎨 TIKNOVU - Especificación de Diseño y Estética

## Identidad Visual

### 🌈 Paleta de Colores Completa

#### Colores Primarios
- **Púrpura Principal**: `#667eea` - Usado en botones, headers, acentos principales
- **Púrpura Oscuro**: `#764ba2` - Usado en gradientes, hover states
- **Fondo Gradiente**: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`

#### Colores Planetarios
- **TERRA (🌍)**: `#4CAF50` - Verde bosque (naturaleza y cultura)
- **NOVA (🔬)**: `#2196F3` - Azul ciencia (investigación)
- **CHRONOS (⏳)**: `#FF9800` - Naranja antigüedad (historia)
- **GAIA (🌱)**: `#8BC34A` - Verde claro (vida)
- **MATHION (➗)**: `#9C27B0` - Púrpura matemático (lógica)
- **LINGUA (🗣️)**: `#F44336` - Rojo comunicación (lenguaje)
- **ATLAS (🗺️)**: `#00BCD4` - Cyan exploración (geografía)

#### Colores de Estado
- **Éxito**: `#4CAF50` - Respuestas correctas
- **Error**: `#FF6B6B` - Respuestas incorrectas
- **Advertencia**: `#FFD700` - Alertas y especiales
- **Info**: `#2196F3` - Información

#### Rarezas de Amuletos
- **Común**: `#e0e0e0` - Gris claro
- **Raro**: `#64B5F6` - Azul
- **Épico**: `#BA68C8` - Púrpura
- **Legendario**: `linear-gradient(135deg, #FFD700, #FFA500)` - Oro

### 🔤 Tipografía

#### Fuente Principal: Poppins
```css
font-family: 'Poppins', 'Segoe UI', 'Roboto', sans-serif;
```

#### Pesos Utilizados
- **Regular (400)**: Texto del cuerpo, descripciones
- **Medium (600)**: Etiquetas, textos destacados
- **Bold (700)**: Títulos, headers, énfasis

#### Tamaños de Fuente
- **Grandes Titles**: 2.5em - 3em
- **Títulos Sección**: 1.8em - 2em
- **Subtítulos**: 1.2em - 1.5em
- **Texto Normal**: 1em
- **Pequeño**: 0.9em - 0.95em
- **Muy Pequeño**: 0.8em - 0.85em

### 📐 Espaciado

#### Padding Estándar
```css
.p-1 { padding: 0.5rem; }    /* 8px */
.p-2 { padding: 1rem; }      /* 16px */
.p-3 { padding: 1.5rem; }    /* 24px */
.p-4 { padding: 2rem; }      /* 32px */
```

#### Margins Estándar
```css
.mt-1, .mb-1 { margin: 0.5rem; }    /* 8px */
.mt-2, .mb-2 { margin: 1rem; }      /* 16px */
.mt-3, .mb-3 { margin: 1.5rem; }    /* 24px */
.mt-4, .mb-4 { margin: 2rem; }      /* 32px */
```

#### Gaps en Grillas
- Cards: 25-30px
- Elementos pequeños: 10-15px
- Secciones: 40-50px

### 🔲 Componentes

#### Botones
```
Estilo: Rounded (border-radius: 50px)
Padding: 15px 40px (grande), 10px 20px (pequeño)
Sombra: 0 5px 15px rgba(102, 126, 234, 0.3)
Hover: translateY(-3px), sombra aumentada
Transición: all 0.3s
```

#### Tarjetas (Cards)
```
Border-radius: 20px
Padding: 25-30px
Sombra: 0 10px 30px rgba(0, 0, 0, 0.15)
Hover: translateY(-8px a -10px), sombra aumentada
Fondo: rgba(255, 255, 255, 0.95)
```

#### Barras de Progreso
```
Alto: 8-20px
Border-radius: 15px
Fondo: #e0e0e0
Relleno: Gradiente temático
Transición: width 0.5s ease
```

#### Inputs y Formularios
```
Padding: 12px 15px
Border: 2px solid #e0e0e0
Border-radius: 10px
Focus: border-color: #667eea, box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1)
```

### ✨ Efectos y Animaciones

#### Animación de Aparición
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

#### Animación de Deslizamiento (Arriba)
```css
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

#### Animación de Flotación
```css
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}
```

#### Animación de Salto
```css
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
```

#### Animación de Pulsación
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

#### Velocidades Estándar
- **Rápido**: 0.3s
- **Normal**: 0.5s
- **Lento**: 0.8s
- **Muy Lento**: 1.5s

#### Timing Functions
- **Smooth**: ease-out
- **Natural**: cubic-bezier(0.34, 1.56, 0.64, 1)
- **Linear**: linear

### 📱 Responsive Design

#### Breakpoints
```css
/* Desktop */
@media (min-width: 1200px) { }

/* Tablet */
@media (max-width: 968px) { }

/* Mobile */
@media (max-width: 768px) { }

/* Mobile Pequeño */
@media (max-width: 480px) { }
```

#### Cambios Responsive
- Grillas: `grid-template-columns: 1fr` en mobile
- Flexbox: Cambiar a `flex-direction: column`
- Padding: Reducir a la mitad en mobile
- Font-size: Reducir 1-2 tamaños

### 🎯 Componentes Específicos

#### Hero Banner
- Fondo: Blanco con sombra
- Border-radius: 30px
- Padding: 50px (desktop), 30px (mobile)
- Layout: Flex row (desktop), column (mobile)
- Contenido izq: 50% ancho, texto y CTA
- Gráfico dcha: 50% ancho, elementos flotantes

#### Grillas de Tarjetas
- Columnas: `repeat(auto-fit, minmax(280px, 1fr))`
- Gap: 25-30px
- Max-width: 1400px
- Margin: 0 auto

#### Modal
- Fondo: `rgba(0, 0, 0, 0.5)`
- Contenido: 500px máximo
- Border-radius: 30px
- Padding: 40px
- Z-index: 1000

#### Navbar
- Altura: 70-80px
- Background: `rgba(255, 255, 255, 0.95)`
- Backdrop-filter: blur(10px)
- Box-shadow: `0 5px 20px rgba(0, 0, 0, 0.1)`
- Position: sticky
- Z-index: 100

### 🌙 Modo Oscuro (Futuro)

Cuando se implemente modo oscuro:
- Invertir colores primarios
- Mantener acentos
- Aumentar contraste
- Adaptar sombras

## 🎬 Consideraciones para Video Tráiler

### Estética
- Colores vibrantes y alegres
- Animaciones suaves y naturales
- Transiciones cinematográficas
- Efectos de partículas
- Glow y bloom efectos

### Composición Visual
- 16:9 Aspect Ratio
- 60-90 segundos de duración
- Transiciones entre escenas: 0.5-1s
- Música: Épica pero alegre

### Elementos Clave
- Logo prominente en el final
- Mascotas deben ser adorables y expresivas
- Planetas visualmente distintos
- Efectos visuales de XP y recompensas
- Interfaz holográfica futurista

---

**Nota**: Esta especificación es la base visual de TIKNOVU. Mantener consistencia en toda la aplicación.
