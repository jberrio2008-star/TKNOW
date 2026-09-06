import "./App.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getFirebaseStatus, readCloudProfile, saveCloudProfile } from "./firebaseRealtime";
import { loginWithEmail, logoutFirebaseUser, registerWithEmail, signInWithGoogleAccount } from "./firebaseAuth";

const STORAGE_KEY = "tknow-progress-v2";
const DB_KEY = "tknow-local-database-v1";

const aparienciaInicial = {
  tema: "google",
  tamanoLetra: 100,
};

const temasApariencia = [
  { id: "google", nombre: "Google", color: "#4285f4", secundario: "#34a853", acento: "#fbbc05", peligro: "#ea4335" },
  { id: "morado", nombre: "TKNOW", color: "#46178f", secundario: "#188a07", acento: "#ffdf7e", peligro: "#e21b3c" },
  { id: "oceano", nombre: "Océano", color: "#087b8f", secundario: "#16c7b7", acento: "#8fdcff", peligro: "#ff6b6b" },
  { id: "solar", nombre: "Solar", color: "#d89e00", secundario: "#ff8a3d", acento: "#ffe08a", peligro: "#c53030" },
];

const crearIdPerfil = (tipo, valor = "local") => `${tipo}:${valor.trim().toLowerCase() || "local"}`;

const crearIdFirebase = (uid) => `firebase:${uid}`;

const mensajeAuth = (error) => {
  const code = error?.code || "";
  if (code.includes("popup-closed")) return "Se cerró la ventana de Google antes de terminar.";
  if (code.includes("email-already-in-use")) return "Ese correo ya está registrado. Usa Iniciar sesión.";
  if (code.includes("invalid-email")) return "Escribe un correo válido.";
  if (code.includes("weak-password")) return "La contraseña debe tener al menos 6 caracteres.";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
    return "Correo o contraseña incorrectos.";
  }
  return "No se pudo completar el acceso con Firebase.";
};

const leerBaseDatos = () => {
  try {
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : { perfiles: {} };
  } catch {
    return { perfiles: {} };
  }
};

const guardarPerfilEnDB = (perfilId, datos) => {
  const db = leerBaseDatos();
  db.perfiles[perfilId] = {
    ...(db.perfiles[perfilId] ?? {}),
    ...datos,
    actualizado: new Date().toISOString(),
  };
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

const leerPerfilDeDB = (perfilId) => leerBaseDatos().perfiles[perfilId] ?? {};

const niveles = [
  {
    id: 1,
    icono: "🪐",
    titulo: "Planetas",
    pregunta: "¿Cuál es el planeta más grande del sistema solar?",
    opciones: ["Marte", "Júpiter", "Venus", "Mercurio"],
    correcta: "Júpiter",
    recompensa: 25,
    xp: 20,
    dato: "Júpiter es tan grande que cabrían más de 1.300 Tierras dentro de él.",
    planeta: "NOVA",
    unidad: "Unidad 1: El universo",
    descripcion: "Explora el sistema solar y entiende cómo se organizan los grandes mundos del espacio.",
    subniveles: [
      { nombre: "Conceptos básicos", icono: "🌠", descripcion: "Entiende qué hace especial a cada planeta." },
      { nombre: "Galaxias", icono: "✨", descripcion: "Relaciona movimientos y tamaños en el sistema solar." },
      { nombre: "Estrellas", icono: "⭐", descripcion: "Reconoce la escala del universo." },
    ],
    misionFinal: {
      titulo: "Misión espacial",
      descripcion: "Usa todo lo aprendido para resolver la última señal del sistema solar.",
    },
    microdato: "La luz del Sol tarda alrededor de 8 minutos y 20 segundos en llegar a la Tierra.",
  },
  {
    id: 2,
    icono: "🌱",
    titulo: "Naturaleza",
    pregunta: "¿Qué necesita una planta para crecer sana?",
    opciones: ["Luz, agua y nutrientes", "Solo piedras", "Hielo y fuego", "Oscuridad total"],
    correcta: "Luz, agua y nutrientes",
    recompensa: 30,
    xp: 25,
    dato: "La luz ayuda a las plantas a producir su alimento mediante fotosíntesis.",
    planeta: "GAIA",
    unidad: "Unidad 2: Vida y ecosistemas",
    descripcion: "Descubre qué necesita la vida para crecer, respirar y sostener un ecosistema saludable.",
    subniveles: [
      { nombre: "Biología básica", icono: "🌿", descripcion: "Revisa qué hace vivir a una planta." },
      { nombre: "Ecosistemas", icono: "🌍", descripcion: "Conecta especies, luz y agua." },
      { nombre: "Crecimiento", icono: "🌱", descripcion: "Entiende patrones de vida y reacción al entorno." },
    ],
    misionFinal: {
      titulo: "Misión de Gaia",
      descripcion: "Reconoce cómo un ecosistema responde a la luz, el agua y la vida que lo habita.",
    },
    microdato: "Las plantas liberan oxígeno durante la fotosíntesis y ayudan a mantener la vida en la Tierra.",
  },
  {
    id: 3,
    icono: "☄️",
    titulo: "Cometas",
    pregunta: "¿De qué están hechos muchos cometas?",
    opciones: ["Dulce", "Hielo, polvo y roca", "Vidrio", "Madera"],
    correcta: "Hielo, polvo y roca",
    recompensa: 40,
    xp: 30,
    dato: "Cuando un cometa se acerca al Sol, parte de su hielo se transforma en gas y forma una cola.",
    planeta: "NOVA",
    unidad: "Unidad 3: Objetos del espacio",
    descripcion: "Descubre cómo viajan los cometas y qué revelan sobre el origen del sistema solar.",
    subniveles: [
      { nombre: "Composición", icono: "🧊", descripcion: "Identifica qué elementos forman un cometa." },
      { nombre: "Impacto solar", icono: "☀️", descripcion: "Relaciona la cercanía al Sol con la cola del cometa." },
      { nombre: "Recorrido orbital", icono: "🛰️", descripcion: "Entiende el movimiento a través del espacio." },
    ],
    misionFinal: {
      titulo: "Traza del cometa",
      descripcion: "Usa la composición y el movimiento del cometa para resolver el último desafío.",
    },
    microdato: "Los cometas tienen colas que crecen cuando se calientan cerca del Sol.",
  },
  {
    id: 4,
    icono: "🧪",
    titulo: "Ciencia",
    pregunta: "¿Qué instrumento usamos para observar objetos muy pequeños?",
    opciones: ["Telescopio", "Microscopio", "Brújula", "Termómetro"],
    correcta: "Microscopio",
    recompensa: 45,
    xp: 30,
    dato: "Los microscopios permiten ver células, bacterias y detalles invisibles a simple vista.",
    planeta: "NOVA",
    unidad: "Unidad 4: Experimentación",
    descripcion: "Aprende a observar, medir y descubrir con herramientas científicas.",
    subniveles: [
      { nombre: "Observación", icono: "🔍", descripcion: "Detén tu atención en detalles clave." },
      { nombre: "Herramientas", icono: "🧰", descripcion: "Relaciona cada instrumento con su función." },
      { nombre: "Prueba", icono: "⚗️", descripcion: "Evalúa evidencia para llegar a una conclusión." },
    ],
    misionFinal: {
      titulo: "Laboratorio secreto",
      descripcion: "Combina observación, prueba y análisis para resolver la última incógnita.",
    },
    microdato: "Los microscopios permiten observar detalles miles de veces más pequeños de lo que vemos a simple vista.",
  },
  {
    id: 5,
    icono: "⚡",
    titulo: "Energía",
    pregunta: "¿Cuál de estas es una fuente de energía renovable?",
    opciones: ["Carbón", "Petróleo", "Sol", "Gasolina"],
    correcta: "Sol",
    recompensa: 50,
    xp: 35,
    dato: "La energía solar aprovecha la luz del Sol y no se agota con el uso diario.",
    planeta: "NOVA",
    unidad: "Unidad 5: Fuentes energéticas",
    descripcion: "Conoce cómo la energía puede renovarse y mejorar la forma en que vivimos.",
    subniveles: [
      { nombre: "Renovables", icono: "🌞", descripcion: "Reconoce fuentes que se regeneran." },
      { nombre: "Transformación", icono: "🔌", descripcion: "Entiende cómo llega la energía a las personas." },
      { nombre: "Ahorro", icono: "💡", descripcion: "Relaciona el uso consciente con la tecnología." },
    ],
    misionFinal: {
      titulo: "Estación de energía",
      descripcion: "Aplica lo aprendido para restaurar la energía del módulo.",
    },
    microdato: "La energía solar es una fuente renovable porque la luz del Sol llega de forma continua al planeta.",
  },
  {
    id: 6,
    icono: "🧠",
    titulo: "Lógica",
    pregunta: "Si tienes 3 estrellas y ganas 2 más, ¿cuántas estrellas tienes?",
    opciones: ["4", "5", "6", "7"],
    correcta: "5",
    recompensa: 60,
    xp: 40,
    dato: "Resolver paso a paso ayuda a evitar errores: 3 + 2 = 5.",
    planeta: "MATHION",
    unidad: "Unidad 6: Patrones y lógica",
    descripcion: "Observa secuencias y usa el razonamiento para resolver problemas con precisión.",
    subniveles: [
      { nombre: "Series", icono: "🔢", descripcion: "Detecta cómo cambia una secuencia." },
      { nombre: "Pensamiento", icono: "🧩", descripcion: "Construye soluciones paso a paso." },
      { nombre: "Razonamiento", icono: "📐", descripcion: "Conecta los datos con la respuesta correcta." },
    ],
    misionFinal: {
      titulo: "Señal lógica",
      descripcion: "Resuelve la secuencia para abrir el siguiente portal del viaje.",
    },
    microdato: "Cuando una secuencia tiene un patrón, resolverla paso a paso reduce errores y acelera el análisis.",
  },
  {
    id: 7,
    icono: "🌊",
    titulo: "Océanos",
    pregunta: "¿Qué cubre la mayor parte de la superficie de la Tierra?",
    opciones: ["Desiertos", "Océanos", "Montañas", "Ciudades"],
    correcta: "Océanos",
    recompensa: 65,
    xp: 42,
    dato: "Los océanos cubren cerca del 71% de la superficie del planeta.",
    planeta: "ATLAS",
    unidad: "Unidad 7: Aguas del planeta",
    descripcion: "Reconoce la importancia de los océanos y cómo influyen en clima, vida y geografía.",
    subniveles: [
      { nombre: "Superficie", icono: "🌐", descripcion: "Compara océanos, continentes y paisajes." },
      { nombre: "Clima", icono: "🌤️", descripcion: "Entiende cómo regulan el calor del planeta." },
      { nombre: "Vida marina", icono: "🐠", descripcion: "Relaciona el océano con la biodiversidad." },
    ],
    misionFinal: {
      titulo: "Ruta oceánica",
      descripcion: "Aplica tus conocimientos para seguir la ruta del océano escondido.",
    },
    microdato: "Los océanos cubren alrededor del 71% de la superficie terrestre y regulan el clima global.",
  },
  {
    id: 8,
    icono: "🦴",
    titulo: "Cuerpo humano",
    pregunta: "¿Qué órgano bombea la sangre por el cuerpo?",
    opciones: ["Pulmón", "Corazón", "Estómago", "Cerebro"],
    correcta: "Corazón",
    recompensa: 70,
    xp: 45,
    dato: "El corazón funciona como una bomba que impulsa la sangre todo el tiempo.",
    planeta: "GAIA",
    unidad: "Unidad 8: Cuerpo humano",
    descripcion: "Explora las funciones principales del cuerpo y cómo cada parte trabaja en conjunto.",
    subniveles: [
      { nombre: "Órganos", icono: "🫀", descripcion: "Reconoce las partes principales del sistema corporal." },
      { nombre: "Sangre", icono: "🩸", descripcion: "Entiende cómo se mueve el flujo vital." },
      { nombre: "Función", icono: "⚙️", descripcion: "Relaciona cada órgano con su trabajo específico." },
    ],
    misionFinal: {
      titulo: "Pulso vital",
      descripcion: "Usa la anatomía para restaurar el ritmo del cuerpo del planeta.",
    },
    microdato: "El corazón bombea la sangre en un ciclo continuo para llevar oxígeno y nutrientes a todo el cuerpo.",
  },
  {
    id: 9,
    icono: "🧭",
    titulo: "Geografía",
    pregunta: "¿Cuál es el continente donde está Colombia?",
    opciones: ["Asia", "Europa", "América", "Oceanía"],
    correcta: "América",
    recompensa: 75,
    xp: 48,
    dato: "Colombia está en América del Sur.",
    planeta: "ATLAS",
    unidad: "Unidad 9: Mapas y continentes",
    descripcion: "Ubica países, continentes y rutas para comprender mejor el mundo que habitamos.",
    subniveles: [
      { nombre: "Continentes", icono: "🌍", descripcion: "Relaciona cada región con su lugar en el mundo." },
      { nombre: "Rutas", icono: "🧭", descripcion: "Entiende cómo se orientan los paisajes." },
      { nombre: "Ubicación", icono: "📍", descripcion: "Identifica puntos clave del mapa." },
    ],
    misionFinal: {
      titulo: "Brújula del mundo",
      descripcion: "Usa ubicación, regiones y dirección para resolver el mapa final.",
    },
    microdato: "Colombia está ubicada en América del Sur y es uno de los países más biodiversos del planeta.",
  },
  {
    id: 10,
    icono: "🔢",
    titulo: "Patrones",
    pregunta: "¿Qué número sigue en la secuencia 2, 4, 6, 8...?",
    opciones: ["9", "10", "12", "16"],
    correcta: "10",
    recompensa: 85,
    xp: 52,
    dato: "La secuencia avanza sumando 2 cada vez.",
    planeta: "MATHION",
    unidad: "Unidad 10: Maestría final",
    descripcion: "Aplica todo lo aprendido para cerrar la ruta del universo y convertirte en maestro TKNOW.",
    subniveles: [
      { nombre: "Patrones", icono: "🔢", descripcion: "Detecta los cambios numéricos y su lógica." },
      { nombre: "Secuencias", icono: "📈", descripcion: "Relaciona cada paso con la estructura total." },
      { nombre: "Síntesis", icono: "🏆", descripcion: "Usa todo el aprendizaje previo para resolver la última prueba." },
    ],
    misionFinal: {
      titulo: "Maestría final",
      descripcion: "Vuelve a unir cada concepto para cerrar la misión final del universo TKNOW.",
    },
    microdato: "Las secuencias numéricas son patrones que permiten predecir el siguiente paso con lógica.",
  },
];

const microDatos = {
  NOVA: [
    "La luz del Sol tarda alrededor de 8 minutos y 20 segundos en llegar a la Tierra.",
    "Los planetas giran alrededor del Sol gracias a la gravedad y a su movimiento orbital.",
    "Muchas estrellas son mucho más grandes que cualquier planeta del sistema solar.",
  ],
  GAIA: [
    "Las plantas liberan oxígeno durante la fotosíntesis y ayudan a sostener la vida.",
    "Los ecosistemas dependen del equilibrio entre agua, luz, aire y organismos vivos.",
    "La vida en la Tierra depende de procesos naturales que se conectan entre sí.",
  ],
  MATHION: [
    "Las secuencias numéricas ayudan a detectar patrones y predecir el siguiente paso.",
    "La lógica es una herramienta para entender relaciones entre datos y soluciones.",
    "Muchos problemas del mundo real se resuelven con patrones y reglas.",
  ],
  ATLAS: [
    "Los océanos cubren cerca del 71% de la superficie terrestre.",
    "Los mapas ayudan a ubicarnos en espacios grandes, incluso sin ver el lugar directamente.",
    "La geografía explica cómo el relieve, el clima y los recursos influyen en las personas.",
  ],
};

const rutasConocimiento = [
  {
    nombre: "Ciencia",
    descripcion: "Química → Física → Astronomía",
    destacados: [1, 4, 5],
  },
  {
    nombre: "Matemáticas",
    descripcion: "Patrones → Lógica → Secuencias",
    destacados: [6, 10],
  },
  {
    nombre: "Comunicación",
    descripcion: "Participación → Explicación → Debate",
    destacados: [2, 7],
  },
];

const escenariosNivel = {
  1: {
    nombre: "La célula perdida",
    descripcion: "El jugador rescata orgánulos y toma decisiones para restaurar la energía de la célula.",
    actividades: [
      {
        tipo: "drag",
        titulo: "Arrastra los orgánulos",
        pregunta: "Lleva cada parte a su lugar para salvar la célula.",
        opciones: ["Núcleo", "Mitocondria", "Cloroplasto", "Membrana"],
        correcta: "Mitocondria",
        explicacion: "Las mitocondrias generan energía para la célula y permiten que funcione bien.",
      },
      {
        tipo: "multiple",
        titulo: "Verdadero o falso",
        pregunta: "Las mitocondrias producen energía para la célula.",
        opciones: ["Verdadero", "Falso"],
        correcta: "Verdadero",
        explicacion: "Las mitocondrias convierten nutrientes en energía útil para vivir.",
      },
      {
        tipo: "decision",
        titulo: "Mejor decisión",
        pregunta: "La célula necesita energía rápidamente. ¿Qué estructura debería utilizar?",
        opciones: ["Núcleo", "Mitocondria", "Membrana", "Ribosoma"],
        correcta: "Mitocondria",
        explicacion: "La energía se obtiene principalmente en las mitocondrias.",
      },
      {
        tipo: "jefe",
        titulo: "Emergencia celular",
        pregunta: "La célula pierde energía. ¿Qué haces primero para recuperar el equilibrio?",
        opciones: ["Revisar la evidencia", "Adivinar", "Ignorar el problema", "Apagar la célula"],
        correcta: "Revisar la evidencia",
        explicacion: "La respuesta correcta es analizar primero, porque el pensamiento científico da soluciones reales.",
      },
    ],
  },
  2: {
    nombre: "El misterio del museo",
    descripcion: "Historia + pistas + decisiones que cambian el resultado.",
    actividades: [
      {
        tipo: "orden",
        titulo: "Ordena la línea histórica",
        pregunta: "Ordena la secuencia correcta: Independencia → ? → ? → República.",
        opciones: ["Constitución", "Conflicto", "Reconstrucción", "Asamblea"],
        correcta: "Conflicto",
        explicacion: "La historia avanza por conflictos, decisiones y nuevos sistemas políticos.",
      },
      {
        tipo: "detective",
        titulo: "Encuentra la pista falsa",
        pregunta: "¿Qué documento está históricamente incorrecto?",
        opciones: ["Simón Bolívar lideró procesos independentistas", "Colón llegó a América en 1492", "Napoleón gobernó Francia", "La República nació antes de la independencia"],
        correcta: "La República nació antes de la independencia",
        explicacion: "La República es un sistema posterior a la etapa independentista y su construcción histórica fue más compleja.",
      },
      {
        tipo: "decision",
        titulo: "Toma una decisión",
        pregunta: "Eres un líder durante un conflicto histórico. ¿Qué harías?",
        opciones: ["Escuchar a tu equipo y negociar", "Ignorar el clamor social", "Destruir la evidencia", "Cancelar la acción"],
        correcta: "Escuchar a tu equipo y negociar",
        explicacion: "La toma de decisiones históricas exige escuchar, analizar y actuar con criterio.",
      },
      {
        tipo: "jefe",
        titulo: "Reconstruye la línea del tiempo",
        pregunta: "¿Cuál fue el mejor camino para resolver la crisis histórica?",
        opciones: ["Reunir pruebas y elegir una estrategia", "Inventar una versión de los hechos", "Esperar sin decidir", "Eliminar a los protagonistas"],
        correcta: "Reunir pruebas y elegir una estrategia",
        explicacion: "El análisis de fuentes y la decisión con criterio son la base del pensamiento histórico.",
      },
    ],
  },
  4: {
    nombre: "Laboratorio Nova",
    descripcion: "Ciencia experimental, observación y análisis de datos.",
    actividades: [
      {
        tipo: "experimento",
        titulo: "Experimento científico",
        pregunta: "¿Qué necesitas para comprobar si una planta necesita luz para crecer?",
        opciones: ["Luz, agua y control", "Solo tierra", "Solo hielo", "Nada"],
        correcta: "Luz, agua y control",
        explicacion: "Una prueba científica requiere variables y comparación para saber qué factor hace la diferencia.",
      },
      {
        tipo: "clasifica",
        titulo: "¿Vivo o no vivo?",
        pregunta: "Selecciona lo que debe incluirse en una lista de seres vivos.",
        opciones: ["Árbol, perro, bacteria", "Piedra, agua, vidrio", "Luz, aire, metal", "Ninguna"],
        correcta: "Árbol, perro, bacteria",
        explicacion: "Los seres vivos cumplen funciones vitales y responden a su entorno.",
      },
      {
        tipo: "decision",
        titulo: "Riesgo en el laboratorio",
        pregunta: "Encuentras una sustancia desconocida. ¿Qué haces?",
        opciones: ["La analizas con protección", "La hueles", "La mezclas con otra", "La pruebas sin cuidado"],
        correcta: "La analizas con protección",
        explicacion: "La ciencia exige seguridad, observación y procedimientos adecuados.",
      },
      {
        tipo: "jefe",
        titulo: "Hipótesis final",
        pregunta: "¿Qué te permite llegar a una conclusión fiable?",
        opciones: ["Dados, suposiciones y azar", "Observación, pruebas y análisis", "Opiniones sin evidencia", "Solo intuición"],
        correcta: "Observación, pruebas y análisis",
        explicacion: "El método científico transforma una idea en conocimiento válido.",
      },
    ],
  },
  6: {
    nombre: "Laboratorio de números",
    descripcion: "Matemáticas con lógica, secuencias y decisiones aplicadas.",
    actividades: [
      {
        tipo: "build",
        titulo: "Construye la ecuación",
        pregunta: "Arma la expresión correcta para resolver el problema.",
        opciones: ["2 + 5 = 7", "2 × 5 = 7", "5 - 2 = 7", "7 + 2 = 5"],
        correcta: "2 + 5 = 7",
        explicacion: "La construcción de ecuaciones ayuda a comprender relaciones numéricas reales.",
      },
      {
        tipo: "completa",
        titulo: "Completa la operación",
        pregunta: "5 × __ = 35",
        opciones: ["5", "6", "7", "8"],
        correcta: "7",
        explicacion: "35 es 5 veces 7, así que la operación está equilibrada.",
      },
      {
        tipo: "decision",
        titulo: "Tienes $20.000",
        pregunta: "Compras algo por $7.500. ¿Cuánto te queda?",
        opciones: ["$12.500", "$7.000", "$13.500", "$10.000"],
        correcta: "$12.500",
        explicacion: "20.000 - 7.500 = 12.500. El cálculo real da la decisión correcta.",
      },
      {
        tipo: "jefe",
        titulo: "Desafío del patrón",
        pregunta: "¿Qué sigue en la secuencia 2, 4, 8, 16, ?",
        opciones: ["18", "20", "24", "32"],
        correcta: "32",
        explicacion: "Cada número se duplica, por eso el siguiente es 32.",
      },
    ],
  },
  7: {
    nombre: "Expedición Atlas",
    descripcion: "Geografía, rutas, mapas y decisiones de viaje.",
    actividades: [
      {
        tipo: "mapa",
        titulo: "Encuentra el lugar",
        pregunta: "¿Dónde está Colombia en el mapa?",
        opciones: ["América del Sur", "Europa", "Asia", "África"],
        correcta: "América del Sur",
        explicacion: "Colombia se ubica en el norte de América del Sur.",
      },
      {
        tipo: "ruta",
        titulo: "Sigue la ruta",
        pregunta: "¿Qué camino sería el más estratégico para viajar desde Colombia hasta Perú?",
        opciones: ["Ruta terrestre por América del Sur", "Ruta hacia el polo norte", "Ruta por el océano sin mapa", "Ninguna"],
        correcta: "Ruta terrestre por América del Sur",
        explicacion: "La geografía y la ruta más directa dan una respuesta útil y realista.",
      },
      {
        tipo: "decision",
        titulo: "Expedición urgente",
        pregunta: "Necesitas llegar a otro continente rápido. ¿Qué elegirías?",
        opciones: ["Avión", "Bicicleta", "Camino a pie", "Barco sin destino"],
        correcta: "Avión",
        explicacion: "La rapidez y la logística hacen del avión la mejor opción para largas distancias.",
      },
      {
        tipo: "jefe",
        titulo: "Ronda final del mapa",
        pregunta: "¿Qué te ayuda a tomar la mejor decisión en una expedición?",
        opciones: ["La ubicación, el clima y la distancia", "La suerte", "Solo el tiempo", "La primera idea"],
        correcta: "La ubicación, el clima y la distancia",
        explicacion: "La geografía combina señales del terreno y del entorno para tomar buenas decisiones.",
      },
    ],
  },
};

const decisionesParticipacion = [
  {
    pregunta: "El profesor pregunta algo en clase y sabes la respuesta, pero tienes miedo de equivocarte. ¿Qué haces?",
    opciones: ["Levanto la mano y respondo", "Pido que repitan la pregunta", "Escucho a otros y después participo", "No digo nada"],
    correcta: "Pido que repitan la pregunta",
    explicacion: "Pedir que repitan la pregunta también es una forma válida de participar y fortalecer la confianza.",
  },
  {
    pregunta: "Tu equipo tiene que hacer una exposición mañana y nadie quiere hablar. ¿Cuál es la mejor decisión?",
    opciones: ["Repartir las partes entre todos", "Hacerla tú solo", "Cancelar la exposición", "No hacer nada"],
    correcta: "Repartir las partes entre todos",
    explicacion: "La participación real se fortalece cuando el grupo comparte tareas y responsabilidad.",
  },
  {
    pregunta: "Un compañero no entiende una explicación. ¿Qué harías?",
    opciones: ["Explico de otra manera", "Me río", "Lo ignoro", "Espero a que termine la clase"],
    correcta: "Explico de otra manera",
    explicacion: "Ayudar a otros también demuestra dominio y mejora la comunidad de aprendizaje.",
  },
];

const eventosMapa = [
  { icono: "☄️", titulo: "Meteorito", texto: "¡Un meteorito ha dejado un bonus!", premio: 10, tipo: "xp" },
  { icono: "🛸", titulo: "Señal desconocida", texto: "Detectamos una nave con una misión secreta.", premio: 20, tipo: "reto" },
  { icono: "🌟", titulo: "Estrella fugaz", texto: "Acierta a tiempo y gana un bonus extra.", premio: 5, tipo: "monedas" },
  { icono: "👾", titulo: "Mascota perdida", texto: "Encontramos a una criatura curiosa. Completa un mini reto.", premio: 15, tipo: "mascota" },
];

const portalesConexion = {
  4: {
    titulo: "Portal de conexión: Ciencia + Matemáticas",
    descripcion: "Las matemáticas ayudan a entender cómo se miden los cambios físicos.",
    pregunta: "Si un experimento duplica la cantidad de un compuesto cada minuto, ¿cuánto habrá al cabo de 2 minutos si empiezas con 3 unidades?",
    opciones: ["3", "6", "9", "12"],
    correcta: "12",
    pista: "Se duplica dos veces: 3 → 6 → 12.",
  },
  6: {
    titulo: "Portal de conexión: Lógica + Física",
    descripcion: "La lógica te ayuda a interpretar cómo cambia el movimiento de un objeto.",
    pregunta: "Si un cuerpo se mueve más rápido con cada paso, ¿qué tipo de cambio está ocurriendo?",
    opciones: ["Constante", "Creciente", "Inverso", "Ninguno"],
    correcta: "Creciente",
    pista: "La velocidad aumenta, no se mantiene igual.",
  },
};

const tienda = [
  { id: "vidas", nombre: "Pack de vidas", detalle: "Rellena tus 5 vidas", precio: 30, icono: "❤️" },
  { id: "pista", nombre: "Pista", detalle: "Revela la respuesta correcta", precio: 20, icono: "💡" },
  { id: "escudo", nombre: "Escudo", detalle: "Protege 1 error", precio: 45, icono: "🛡️" },
  { id: "bonus", nombre: "Bonus XP", detalle: "+20 XP al instante", precio: 60, icono: "⭐" },
];

const bancoIA = [
  {
    id: "ia-1",
    tipo: "quiz",
    tema: "Astronomía",
    icono: "🛰️",
    pregunta: "¿Qué astro ilumina la Tierra durante el día?",
    opciones: ["La Luna", "El Sol", "Marte", "Un cometa"],
    correcta: "El Sol",
    pista: "Es una estrella.",
  },
  {
    id: "ia-2",
    tipo: "quiz",
    tema: "Matemáticas",
    icono: "➕",
    pregunta: "¿Cuánto es 8 x 3?",
    opciones: ["18", "21", "24", "32"],
    correcta: "24",
    pista: "Suma 8 tres veces.",
  },
  {
    id: "ia-3",
    tipo: "orden",
    tema: "Ciencia",
    icono: "🔬",
    pregunta: "Ordena los pasos del método científico.",
    opciones: ["Experimentar", "Observar", "Preguntar", "Concluir"],
    correcta: "Observar > Preguntar > Experimentar > Concluir",
    pista: "Primero miras con atención y al final explicas lo aprendido.",
  },
  {
    id: "ia-4",
    tipo: "memoria",
    tema: "Lenguaje",
    icono: "📝",
    pregunta: "Elige la palabra que completa mejor: El estudiante ___ una respuesta.",
    opciones: ["escribe", "corre", "duerme", "salta"],
    correcta: "escribe",
    pista: "Tiene relación con usar letras.",
  },
  {
    id: "ia-5",
    tipo: "quiz",
    tema: "Naturaleza",
    icono: "🌿",
    pregunta: "¿Qué gas producen muchas plantas durante la fotosíntesis?",
    opciones: ["Oxígeno", "Humo", "Helio", "Arena"],
    correcta: "Oxígeno",
    pista: "Es el gas que respiramos.",
  },
  {
    id: "ia-6",
    tipo: "quiz",
    tema: "Lógica",
    icono: "🧩",
    pregunta: "Si todos los soles brillan y este objeto es un sol, ¿qué podemos decir?",
    opciones: ["Brilla", "Es de hielo", "No existe", "Es pequeño"],
    correcta: "Brilla",
    pista: "Aplica la regla general al caso.",
  },
];

const rivales = [
  { nombre: "Luna", avatar: "🌙" },
  { nombre: "Nova", avatar: "✨" },
  { nombre: "Cosmo", avatar: "🛸" },
];

const eventosBase = [
  { titulo: "Torneo Relámpago", hora: "09:00", premio: "80 monedas", tipo: "Competencia" },
  { titulo: "Reto de Racha", hora: "15:30", premio: "2 pistas", tipo: "Entrenamiento" },
  { titulo: "Misión de Repaso IA", hora: "19:00", premio: "35 XP", tipo: "Personalizado" },
];

const desafiosArcade = [
  {
    id: "ruleta-quiz",
    modo: "Quiz rápido",
    tema: "Ciencia",
    icono: "⚗️",
    pregunta: "¿Qué cambia de estado sólido a líquido cuando se calienta?",
    opciones: ["Hielo", "Arena", "Papel", "Metal frío"],
    correcta: "Hielo",
    premio: 22,
    xp: 16,
  },
  {
    id: "ruleta-verdad",
    modo: "Verdadero o falso",
    tema: "Espacio",
    icono: "🌕",
    pregunta: "La Luna produce luz propia como una estrella.",
    opciones: ["Verdadero", "Falso"],
    correcta: "Falso",
    premio: 24,
    xp: 18,
  },
  {
    id: "ruleta-orden",
    modo: "Ordena la misión",
    tema: "Investigación",
    icono: "🧬",
    pregunta: "Toca los pasos en el orden correcto.",
    opciones: ["Conclusión", "Pregunta", "Observación", "Experimento"],
    correcta: ["Observación", "Pregunta", "Experimento", "Conclusión"],
    premio: 34,
    xp: 24,
  },
  {
    id: "ruleta-memoria",
    modo: "Memoria de pares",
    tema: "Naturaleza",
    icono: "🌻",
    pregunta: "Encuentra las parejas relacionadas.",
    parejas: [
      ["Abeja", "Poliniza"],
      ["Raíz", "Absorbe agua"],
      ["Hoja", "Fotosíntesis"],
    ],
    premio: 40,
    xp: 28,
  },
];

const retosParticipacion = [
  {
    id: "pregunta",
    icono: "❓",
    titulo: "Haz una pregunta",
    descripcion: "Pregunta algo que aún no entiendas del tema actual.",
    categoria: "Clase",
    xp: 16,
  },
  {
    id: "opinion",
    icono: "💡",
    titulo: "Da tu opinión",
    descripcion: "Expresa lo que piensas con una idea breve y clara.",
    categoria: "Reunión",
    xp: 18,
  },
  {
    id: "ejemplo",
    icono: "🔎",
    titulo: "Pon un ejemplo",
    descripcion: "Relaciona el tema con algo de tu vida o contexto real.",
    categoria: "Clase",
    xp: 20,
  },
  {
    id: "explica",
    icono: "🧠",
    titulo: "Explica con tus palabras",
    descripcion: "Resume la idea con tus propias palabras en una frase.",
    categoria: "Grupo",
    xp: 22,
  },
  {
    id: "resumen",
    icono: "📝",
    titulo: "Haz un resumen",
    descripcion: "Resume lo que se dijo en 1 o 2 frases claras.",
    categoria: "Exposición",
    xp: 24,
  },
  {
    id: "ayuda",
    icono: "🤝",
    titulo: "Ayuda a otra persona",
    descripcion: "Explica a un compañero algo que ya entendiste.",
    categoria: "Equipo",
    xp: 26,
  },
];

const mezclar = (lista) =>
  [...lista]
    .map((valor) => ({ valor, orden: Math.random() }))
    .sort((a, b) => a.orden - b.orden)
    .map(({ valor }) => valor);

const generarActividadesNivel = (nivelItem) => {
  const preguntaBase = nivelItem?.pregunta || "¿Cuál es la mejor decisión para avanzar?";
  const opcionesBase = nivelItem?.opciones || ["Opción A", "Opción B", "Opción C", "Opción D"];
  const correctaBase = nivelItem?.correcta || opcionesBase[0];
  const escenario = escenariosNivel[nivelItem?.id] ?? null;

  if (escenario?.actividades?.length) {
    return escenario.actividades.map((actividad, index) => ({
      ...actividad,
      tipo: actividad.tipo || (index === 0 ? "multiple" : "decision"),
      titulo: actividad.titulo,
      pregunta: actividad.pregunta,
      opciones: actividad.opciones,
      correcta: actividad.correcta,
      explicacion: actividad.explicacion,
    }));
  }

  return [
    {
      tipo: "multiple",
      titulo: "Reto base",
      pregunta: preguntaBase,
      opciones: opcionesBase,
      correcta: correctaBase,
      explicacion: nivelItem?.dato || "La práctica con evidencia hace que el aprendizaje quede más claro.",
    },
    {
      tipo: "decision",
      titulo: "Mejor decisión",
      pregunta: `En ${nivelItem?.titulo || "este nivel"}, ¿qué harías para resolver la situación con mejor criterio?`,
      opciones: ["Analizar la evidencia", "Adivinar sin revisar", "Ignorar la pista", "Pedir ayuda y comprobar"],
      correcta: "Analizar la evidencia",
      explicacion: `La clave aquí es pensar primero y validar con la información disponible: ${nivelItem?.dato || "la práctica y la lógica"}.`,
    },
    {
      tipo: "completa",
      titulo: "Completa la idea",
      pregunta: `La mejor forma de entender ${nivelItem?.titulo || "este tema"} es mediante`,
      opciones: ["la observación y la práctica", "la suerte", "la memorización sin sentido", "el tiempo sin análisis"],
      correcta: "la observación y la práctica",
      explicacion: nivelItem?.dato || "Los conceptos se fortalecen cuando los aplicas con atención.",
    },
    {
      tipo: "jefe",
      titulo: "Jefe del nivel",
      pregunta: `Caso final: ${nivelItem?.misionFinal?.titulo || "Resuelve la misión del nivel"}. ¿Cuál es la mejor respuesta final?`,
      opciones: opcionesBase,
      correcta: correctaBase,
      explicacion: nivelItem?.misionFinal?.descripcion || nivelItem?.dato || "Tu decisión final demuestra que entendiste la idea principal.",
    },
  ];
};

function App() {
  const progresoGuardado = () => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      return guardado ? JSON.parse(guardado) : {};
    } catch {
      return {};
    }
  };

  const guardado = progresoGuardado();

  const [pantalla, setPantalla] = useState("inicio");
  const [vidas, setVidas] = useState(guardado.vidas ?? 5);
  const [monedas, setMonedas] = useState(guardado.monedas ?? 120);
  const [xp, setXp] = useState(guardado.xp ?? 40);
  const [nivelesCompletados, setNivelesCompletados] = useState(guardado.nivelesCompletados ?? []);
  const [nivelActual, setNivelActual] = useState(guardado.nivelActual ?? 1);
  const [resultado, setResultado] = useState("");
  const [sonidoActivo, setSonidoActivo] = useState(guardado.sonidoActivo ?? true);
  const [jugador, setJugador] = useState(guardado.jugador ?? "Jugador TKNOW");
  const [pistas, setPistas] = useState(guardado.pistas ?? 0);
  const [escudos, setEscudos] = useState(guardado.escudos ?? 0);
  const [respuestaElegida, setRespuestaElegida] = useState("");
  const [racha, setRacha] = useState(guardado.racha ?? 0);
  const [rendimiento, setRendimiento] = useState(guardado.rendimiento ?? {});
  const [retoIA, setRetoIA] = useState(guardado.retoIA ?? bancoIA[0]);
  const [torneoRonda, setTorneoRonda] = useState(guardado.torneoRonda ?? 0);
  const [torneoPuntajes, setTorneoPuntajes] = useState(
    guardado.torneoPuntajes ?? { jugador: 0, Luna: 0, Nova: 0, Cosmo: 0 }
  );
  const [notificaciones, setNotificaciones] = useState(
    guardado.notificaciones ?? ["Nova te invitó a un torneo de ciencia.", "Tu mascota encontró una pista gratis."]
  );
  const [mascota, setMascota] = useState(guardado.mascota ?? { nombre: "Tiko", energia: 70, felicidad: 82 });
  const [ahora, setAhora] = useState(new Date());
  const [perfilId, setPerfilId] = useState(guardado.perfilId ?? "guest:local");
  const [tipoPerfil, setTipoPerfil] = useState(guardado.tipoPerfil ?? "Invitado");
  const [authPanel, setAuthPanel] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [entradasJuego, setEntradasJuego] = useState(guardado.entradasJuego ?? 0);
  const [sesionesTotales, setSesionesTotales] = useState(guardado.sesionesTotales ?? 0);
  const [mejorRacha, setMejorRacha] = useState(guardado.mejorRacha ?? guardado.racha ?? 0);
  const [consultaIA, setConsultaIA] = useState("");
  const [chatIA, setChatIA] = useState(
    guardado.chatIA ?? [
      {
        rol: "ia",
        texto: "Hola, soy la IA TKNOW. Puedes preguntarme sobre tus temas, pedir una explicación o solicitar un reto nuevo.",
      },
    ]
  );
  const [firebaseEstado, setFirebaseEstado] = useState(getFirebaseStatus());
  const [desafioArcade, setDesafioArcade] = useState(desafiosArcade[0]);
  const [participaciones, setParticipaciones] = useState(guardado.participaciones ?? 0);
  const [participacionRacha, setParticipacionRacha] = useState(guardado.participacionRacha ?? 0);
  const [participacionActual, setParticipacionActual] = useState(
    guardado.participacionActual ?? retosParticipacion[0]
  );
  const [categoriaParticipacion, setCategoriaParticipacion] = useState(
    guardado.categoriaParticipacion ?? "Clase"
  );
  const [secuenciaOrden, setSecuenciaOrden] = useState([]);
  const [cartasMemoria, setCartasMemoria] = useState([]);
  const [memoriaElegidas, setMemoriaElegidas] = useState([]);
  const [memoriaEncontradas, setMemoriaEncontradas] = useState([]);
  const [giroRuleta, setGiroRuleta] = useState(0);
  const [apariencia, setApariencia] = useState({
    ...aparienciaInicial,
    ...(guardado.apariencia ?? {}),
  });
  const [fxLayer, setFxLayer] = useState([]);
  const [mascotLine, setMascotLine] = useState("Estoy listo para acompañarte en la próxima misión.");
  const [nivelSeleccionado, setNivelSeleccionado] = useState(null);
  const [pantallaCarga, setPantallaCarga] = useState(false);
  const [progresoSubnivel, setProgresoSubnivel] = useState(guardado.progresoSubnivel ?? {});
  const [subnivelActual, setSubnivelActual] = useState(guardado.subnivelActual ?? 0);
  const [misionesCompletadas, setMisionesCompletadas] = useState(guardado.misionesCompletadas ?? []);
  const [combo, setCombo] = useState(guardado.combo ?? 0);
  const [eventoMapa, setEventoMapa] = useState(guardado.eventoMapa ?? eventosMapa[0]);
  const [mostrarExplicacion, setMostrarExplicacion] = useState(false);
  const [portalActual, setPortalActual] = useState(null);
  const [misionesDiarias, setMisionesDiarias] = useState(
    guardado.misionesDiarias ?? [
      { id: "pregunta", titulo: "Haz 1 pregunta en clase", completado: false },
      { id: "microdato", titulo: "Descubre 1 microdato", completado: false },
      { id: "racha", titulo: "Mantén tu racha", completado: false },
    ]
  );
  const [retosNivel, setRetosNivel] = useState([]);
  const [indiceReto, setIndiceReto] = useState(0);
  const [situacionParticipacion, setSituacionParticipacion] = useState(decisionesParticipacion[0]);

  const temaActivo = temasApariencia.find((tema) => tema.id === apariencia.tema) || temasApariencia[0];
  const estilosApariencia = {
    "--theme-primary": temaActivo.color,
    "--theme-secondary": temaActivo.secundario,
    "--theme-accent": temaActivo.acento,
    "--theme-danger": temaActivo.peligro,
    "--app-font-scale": `${apariencia.tamanoLetra / 100}`,
  };

  const nivel = niveles.find((item) => item.id === nivelActual) || niveles[0];
  const completados = nivelesCompletados.length;
  const progreso = Math.round((completados / niveles.length) * 100);
  const esAdmin = jugador === "Creador TKNOW";
  const vidasVista = esAdmin ? "∞" : vidas;
  const monedasVista = esAdmin ? "∞" : monedas;
  const totalRespuestas = Object.values(rendimiento).reduce((total, datos) => total + datos.total, 0);
  const totalCorrectas = Object.values(rendimiento).reduce((total, datos) => total + datos.correctas, 0);
  const precision = totalRespuestas ? Math.round((totalCorrectas / totalRespuestas) * 100) : 0;

  const dominioPorTema = useMemo(() => {
    return Object.entries(rendimiento)
      .map(([tema, datos]) => {
        const porcentaje = datos.total ? Math.round((datos.correctas / datos.total) * 100) : 0;
        let estado = "Necesita práctica";
        if (porcentaje >= 80) estado = "Dominado";
        else if (porcentaje >= 50) estado = "En progreso";

        return { tema, porcentaje, estado };
      })
      .sort((a, b) => b.porcentaje - a.porcentaje);
  }, [rendimiento]);

  const historiaActual = useMemo(() => {
    const historias = {
      1: "El núcleo de Júpiter se apagó. Recupera su conocimiento respondiendo preguntas del sistema solar.",
      2: "Gaia está cubierta de niebla. Solo los que entienden la naturaleza pueden devolver la luz a sus bosques.",
      3: "Los cometas llevan fragmentos de memoria cósmica. Cada acierto reanima un rastro de estrellas.",
      4: "El laboratorio de Nova está bloqueado. La ciencia necesita observación, prueba y precisión.",
      5: "La energía de la estación se está apagando. Cada respuesta correcta activa un nuevo generador.",
      6: "El corredor lógico de Chronos se rompió. El pensamiento ordenado vuelve a abrir el portal del tiempo.",
      7: "Los océanos ocultos de TKNOW exigen atención. Recupera su flujo de conocimiento para volver a navegar.",
      8: "El cuerpo del planeta está debilitado. La anatomía responde mejor cuando entiendes antes de adivinar.",
      9: "La brújula de la Tierra está confundida. La geografía devuelve el rumbo al mapa galáctico.",
      10: "El último patrón del universo se resiste. Resolver la secuencia desbloquea la maestría final.",
    };

    return historias[nivel.id] || `El núcleo del mundo ${nivel.titulo} está listo para ser restaurado.`;
  }, [nivel.id, nivel.titulo]);

  const rango = useMemo(() => {
    if (xp >= 160) return "Maestro TKNOW";
    if (xp >= 110) return "Capitán Galáctico";
    if (xp >= 70) return "Explorador Senior";
    if (xp >= 40) return "Aprendiz Estelar";
    return "Cadete Espacial";
  }, [xp]);

  const misiones = useMemo(
    () => [
      { nombre: "Primer impulso", detalle: "Consigue 50 XP", activo: xp >= 50 },
      { nombre: "Tesoro espacial", detalle: "Alcanza 150 monedas", activo: monedas >= 150 },
      { nombre: "Ruta completa", detalle: `Completa ${niveles.length} niveles`, activo: completados === niveles.length },
      { nombre: "Sin miedo", detalle: "Conserva 5 vidas", activo: vidas === 5 },
      { nombre: "Racha viva", detalle: "Logra 3 respuestas seguidas", activo: racha >= 3 },
      { nombre: "Modo creador", detalle: "Activa poderes de administrador", activo: esAdmin },
    ],
    [completados, esAdmin, monedas, racha, vidas, xp]
  );

  const temaDebil = useMemo(() => {
    const temas = Object.entries(rendimiento);
    const pendientes = temas
      .filter(([, datos]) => datos.total > 0)
      .sort(([, a], [, b]) => a.correctas / a.total - b.correctas / b.total);

    return pendientes[0]?.[0] || "Astronomía";
  }, [rendimiento]);

  const recomendacionIA = useMemo(() => {
    const candidato = bancoIA.find((actividad) => actividad.tema === temaDebil) || bancoIA[torneoRonda % bancoIA.length];
    return candidato;
  }, [temaDebil, torneoRonda]);

  const radarStats = useMemo(
    () => [
      { label: "XP", value: Math.min(100, Math.round((xp / 200) * 100)) },
      { label: "Ruta", value: progreso },
      { label: "Precisión", value: precision },
      { label: "Racha", value: Math.min(100, racha * 20) },
      { label: "Mascota", value: Math.round((mascota.energia + mascota.felicidad) / 2) },
    ],
    [mascota, precision, progreso, racha, xp]
  );

  const radarPoints = useMemo(() => {
    const center = 50;
    const maxRadius = 42;
    return radarStats
      .map((stat, index) => {
        const angle = -Math.PI / 2 + (index * Math.PI * 2) / radarStats.length;
        const radius = (stat.value / 100) * maxRadius;
        return `${center + Math.cos(angle) * radius},${center + Math.sin(angle) * radius}`;
      })
      .join(" ");
  }, [radarStats]);

  const nivelParticipacion = useMemo(() => {
    const valor = Math.min(100, participaciones * 12 + participacionRacha * 8);
    if (valor >= 80) return "Líder";
    if (valor >= 60) return "Comunicador";
    if (valor >= 40) return "Participante";
    if (valor >= 20) return "Observador";
    return "Iniciado";
  }, [participacionRacha, participaciones]);

  const nivelDetalle = useMemo(() => {
    if (!nivelSeleccionado) return null;
    const base = niveles.find((item) => item.id === nivelSeleccionado) || nivel;
    const subniveles = base.subniveles ?? [];
    const avance = Math.max(0, Math.min(subniveles.length, progresoSubnivel[base.id] ?? 0));
    const micro = microDatos[base.planeta] ?? [base.microdato || "La práctica constante convierte cada desafío en aprendizaje."];
    return {
      ...base,
      subniveles,
      microdato: micro[0],
      porcentaje: Math.round((avance / Math.max(1, subniveles.length)) * 100),
      avance,
      portal: portalesConexion[base.id] ?? null,
    };
  }, [nivel, nivelSeleccionado, progresoSubnivel]);

  const iniciarCargaNivel = (id) => {
    const base = niveles.find((item) => item.id === id) || nivel;
    setNivelSeleccionado(id);
    setPantallaCarga(true);
    setMascotLine("Preparando la próxima misión...");
    setResultado(`Preparando misión ${base.titulo}...`);
  };

  const finalizarCargaNivel = useCallback(() => {
    const base = niveles.find((item) => item.id === nivelSeleccionado) || nivel;
    setRetosNivel(generarActividadesNivel(base));
    setIndiceReto(0);
    setPantallaCarga(false);
    setPantalla("nivel");
    setResultado("");
    setRespuestaElegida("");
  }, [nivel, nivelSeleccionado]);

  useEffect(() => {
    if (!pantallaCarga) return undefined;

    let timer = setTimeout(() => {
      finalizarCargaNivel();
    }, 2600);

    return () => clearTimeout(timer);
  }, [pantallaCarga, finalizarCargaNivel]);

  const generarParticipacion = useCallback(() => {
    const indice = (participaciones + participacionRacha + completados + Date.now()) % retosParticipacion.length;
    const base = retosParticipacion[indice];
    const reto = {
      ...base,
      categoria: categoriaParticipacion,
      id: `${base.id}-${Date.now()}`,
    };
    const escenarioParticipacion = decisionesParticipacion[(participaciones + participacionRacha + completados) % decisionesParticipacion.length];
    setSituacionParticipacion(escenarioParticipacion);
    setParticipacionActual(reto);
    setResultado(`Misión de participación: ${reto.titulo} en ${reto.categoria}.`);
  }, [categoriaParticipacion, completados, participacionRacha, participaciones]);

  const activarPortal = (nivelId) => {
    const portal = portalesConexion[nivelId];
    if (!portal) return;
    setPortalActual({ ...portal, id: nivelId });
    setPantalla("portal");
    setResultado(`Portal activo: ${portal.titulo}`);
  };

  const registrarParticipacion = () => {
    const reto = participacionActual || retosParticipacion[0];
    setParticipaciones((actual) => actual + 1);
    setParticipacionRacha((actual) => actual + 1);
    setXp((actual) => Math.min(200, actual + reto.xp));
    setMonedas((actual) => actual + 12);
    setMascota((actual) => ({
      ...actual,
      energia: Math.min(100, actual.energia + 4),
      felicidad: Math.min(100, actual.felicidad + 8),
    }));
    setNotificaciones((actual) => [
      `Te atreviste a participar: ${reto.titulo}.`,
      ...actual,
    ]);
    setResultado(`${reto.icono} ¡Participación registrada! +${reto.xp} XP y +12 monedas.`);
    triggerFeedback("xp", `+${reto.xp} XP ✨`, { mascotText: "¡Ese fue un paso valiente!" });
    generarParticipacion();
  };

  useEffect(() => {
    const persistible = {
      vidas,
      monedas,
      xp,
      nivelesCompletados,
      nivelActual,
      sonidoActivo,
      jugador,
      pistas,
      escudos,
      racha,
      rendimiento,
      retoIA,
      torneoRonda,
      torneoPuntajes,
      notificaciones,
      mascota,
      perfilId,
      tipoPerfil,
      entradasJuego,
      sesionesTotales,
      mejorRacha,
      chatIA,
      apariencia,
      participaciones,
      participacionRacha,
      participacionActual,
      categoriaParticipacion,
      progresoSubnivel,
      subnivelActual,
      misionesCompletadas,
      combo,
      eventoMapa,
      misionesDiarias,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistible));
    guardarPerfilEnDB(perfilId, persistible);
    saveCloudProfile(perfilId, persistible)
      .then((resultadoSync) => {
        setFirebaseEstado(
          resultadoSync.synced
            ? "Perfil sincronizado con Firebase"
            : getFirebaseStatus()
        );
      })
      .catch(() => {
        setFirebaseEstado("Firebase configurado, pero no se pudo sincronizar");
      });
  }, [
    apariencia,
    categoriaParticipacion,
    chatIA,
    combo,
    entradasJuego,
    escudos,
    eventoMapa,
    jugador,
    mascota,
    mejorRacha,
    monedas,
    misionesCompletadas,
    misionesDiarias,
    nivelActual,
    nivelesCompletados,
    notificaciones,
    participacionActual,
    participacionRacha,
    participaciones,
    perfilId,
    pistas,
    progresoSubnivel,
    racha,
    rendimiento,
    retoIA,
    sesionesTotales,
    sonidoActivo,
    subnivelActual,
    tipoPerfil,
    torneoPuntajes,
    torneoRonda,
    vidas,
    xp,
  ]);

  useEffect(() => {
    setMejorRacha((actual) => Math.max(actual, racha));
  }, [racha]);

  useEffect(() => {
    const timer = setInterval(() => setAhora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const sonido = () => {
    if (!sonidoActivo) return;

    const AudioApi = window.AudioContext || window.webkitAudioContext;
    if (!AudioApi) return;

    const audioContext = new AudioApi();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(520, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(720, audioContext.currentTime + 0.08);
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, audioContext.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.16);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.18);
  };

  const sonidoImpacto = useCallback(() => {
    const AudioApi = window.AudioContext || window.webkitAudioContext;
    if (!sonidoActivo || !AudioApi) return;

    const audioContext = new AudioApi();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(180, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(45, audioContext.currentTime + 0.55);
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.35, audioContext.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.65);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.68);
  }, [sonidoActivo]);

  const triggerFeedback = useCallback((kind, text, options = {}) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const duration = options.duration ?? 1400;

    setFxLayer((actual) => [...actual, { id, kind, text }]);

    window.setTimeout(() => {
      setFxLayer((actual) => actual.filter((entry) => entry.id !== id));
    }, duration);

    if (kind === "success" || kind === "xp") {
      sonidoImpacto();
    }

    if (options.mascotText) {
      setMascotLine(options.mascotText);
    }
  }, [sonidoImpacto]);

  const reclamarEventoMapa = useCallback(() => {
    const evento = eventosMapa[(Math.floor(Date.now() / 1000) + completados) % eventosMapa.length];
    setEventoMapa(evento);
    setMonedas((actual) => actual + evento.premio);
    setXp((actual) => Math.min(200, actual + (evento.tipo === "xp" ? 10 : 8)));
    setMascotLine(`${evento.icono} ${evento.texto}`);
    setResultado(`${evento.icono} ${evento.texto} +${evento.premio} monedas y bonus extra.`);
    triggerFeedback("success", `${evento.icono} evento`, { mascotText: evento.texto });
  }, [completados, triggerFeedback]);

  const ambientNodesRef = useRef([]);
  const ambientTimerRef = useRef(null);

  const detenerAmbiente = useCallback(() => {
    if (ambientTimerRef.current) {
      clearInterval(ambientTimerRef.current);
      ambientTimerRef.current = null;
    }

    ambientNodesRef.current.forEach(({ oscillator, gain }) => {
      try {
        gain.gain.cancelScheduledValues(0);
        gain.gain.setValueAtTime(0.0001, 0);
        oscillator.stop(0);
      } catch {
        // No-op: el contexto ya puede estar cerrado.
      }
      try {
        oscillator.disconnect();
        gain.disconnect();
      } catch {
        // No-op: la conexión ya fue cerrada.
      }
    });

    ambientNodesRef.current = [];
  }, []);

  const iniciarAmbiente = useCallback(() => {
    if (!sonidoActivo || ambientNodesRef.current.length > 0) return;

    const AudioApi = window.AudioContext || window.webkitAudioContext;
    if (!AudioApi) return;

    const audioContext = new AudioApi();
    const masterGain = audioContext.createGain();
    masterGain.gain.value = 0.09;
    masterGain.connect(audioContext.destination);

    const bases = [146.83, 196, 220, 293.66, 349.23];
    const nodes = bases.map((base, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const volume = 0.004 + index * 0.0032;

      oscillator.type = index % 2 === 0 ? "triangle" : "sine";
      oscillator.frequency.value = base;
      gain.gain.value = volume;

      oscillator.connect(gain);
      gain.connect(masterGain);
      oscillator.start();

      return { oscillator, gain, base, volume };
    });

    const pulseOsc = audioContext.createOscillator();
    const pulseGain = audioContext.createGain();
    pulseOsc.type = "sawtooth";
    pulseOsc.frequency.value = 2.8;
    pulseGain.gain.value = 0.008;
    pulseOsc.connect(pulseGain);
    pulseGain.connect(masterGain);
    pulseOsc.start();

    ambientNodesRef.current = [...nodes, { oscillator: pulseOsc, gain: pulseGain, base: 2.8, volume: 0.008 }];

    ambientTimerRef.current = setInterval(() => {
      const now = Date.now() * 0.001;
      nodes.forEach(({ oscillator, gain, base, volume }, index) => {
        const drift = 1 + Math.sin(now * (0.45 + index * 0.12) + index * 1.3) * 0.16;
        const pulse = volume * (0.82 + (Math.sin(now * 1.6 + index) + 1) * 0.8);
        oscillator.frequency.setTargetAtTime(base * drift, audioContext.currentTime, 1.3);
        gain.gain.setTargetAtTime(pulse, audioContext.currentTime, 1.0);
      });

      const pulseRate = 2.8 + Math.sin(now * 0.9) * 1.1;
      pulseOsc.frequency.setTargetAtTime(pulseRate, audioContext.currentTime, 1.0);
      pulseGain.gain.setTargetAtTime(0.010 + (Math.sin(now * 1.2) + 1) * 0.017, audioContext.currentTime, 1.1);
    }, 700);
  }, [sonidoActivo]);

  useEffect(() => {
    if (pantalla === "inicio" || pantalla === "intro") {
      detenerAmbiente();
      return undefined;
    }

    if (!sonidoActivo) {
      detenerAmbiente();
      return undefined;
    }

    iniciarAmbiente();
    return () => detenerAmbiente();
  }, [pantalla, sonidoActivo, iniciarAmbiente, detenerAmbiente]);

  useEffect(() => {
    if (pantalla !== "intro") return undefined;

    const timers = [
      setTimeout(sonidoImpacto, 900),
      setTimeout(() => setPantalla("menu"), 2800),
    ];

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [pantalla, sonidoImpacto]);

  const cambiarPantalla = (nuevaPantalla) => {
    sonido();
    setResultado("");
    setRespuestaElegida("");
    setPantalla(nuevaPantalla);
  };

  const aplicarPerfil = (datos) => {
    setVidas(datos.vidas ?? 5);
    setMonedas(datos.monedas ?? 120);
    setXp(datos.xp ?? 40);
    setNivelesCompletados(datos.nivelesCompletados ?? []);
    setNivelActual(datos.nivelActual ?? 1);
    setSonidoActivo(datos.sonidoActivo ?? true);
    setPistas(datos.pistas ?? 0);
    setEscudos(datos.escudos ?? 0);
    setRacha(datos.racha ?? 0);
    setRendimiento(datos.rendimiento ?? {});
    setRetoIA(datos.retoIA ?? bancoIA[0]);
    setTorneoRonda(datos.torneoRonda ?? 0);
    setTorneoPuntajes(datos.torneoPuntajes ?? { jugador: 0, Luna: 0, Nova: 0, Cosmo: 0 });
    setNotificaciones(datos.notificaciones ?? ["Perfil cargado. Tus datos quedaron guardados."]);
    setMascota(datos.mascota ?? { nombre: "Tiko", energia: 70, felicidad: 82 });
    setEntradasJuego(datos.entradasJuego ?? 0);
    setSesionesTotales(datos.sesionesTotales ?? 0);
    setMejorRacha(datos.mejorRacha ?? datos.racha ?? 0);
    setChatIA(
      datos.chatIA ?? [
        {
          rol: "ia",
          texto: "Hola, soy la IA TKNOW. Puedes preguntarme sobre tus temas, pedir una explicación o solicitar un reto nuevo.",
        },
      ]
    );
    setApariencia({ ...aparienciaInicial, ...(datos.apariencia ?? {}) });
  };

  const entrarConPerfil = async ({ id, nombre, tipo, estadoFirebase }) => {
    let perfilGuardado = leerPerfilDeDB(id);
    try {
      const perfilFirebase = await readCloudProfile(id);
      if (perfilFirebase) {
        perfilGuardado = { ...perfilGuardado, ...perfilFirebase };
        guardarPerfilEnDB(id, perfilGuardado);
      }
      setFirebaseEstado(estadoFirebase || "Perfil cargado desde Firebase");
    } catch {
      setFirebaseEstado("Usuario autenticado; progreso usando base local");
    }

    aplicarPerfil(perfilGuardado);
    setPerfilId(id);
    setTipoPerfil(tipo);
    setJugador(perfilGuardado.jugador ?? nombre);
    setEntradasJuego((actual) => actual + 1);
    setSesionesTotales((actual) => actual + 1);
    setPantalla("intro");
  };

  const entrarComoInvitado = async () => {
    sonido();
    const id = crearIdPerfil("invitado", "local");
    await entrarConPerfil({
      id,
      nombre: "Invitado Espacial",
      tipo: "Invitado",
      estadoFirebase: "Modo invitado: no cuenta como registro Firebase",
    });
  };

  const entrarConUsuarioFirebase = async (user, tipo) => {
    const nombre = user.displayName || user.email?.split("@")[0] || "Jugador TKNOW";
    await entrarConPerfil({
      id: crearIdFirebase(user.uid),
      nombre,
      tipo,
      estadoFirebase: `Firebase Auth activo: ${user.email || nombre}`,
    });
  };

  const iniciarConGoogle = async () => {
    sonido();
    setAuthBusy(true);
    setResultado("Abriendo Google...");
    try {
      const user = await signInWithGoogleAccount();
      await entrarConUsuarioFirebase(user, "Google");
      setResultado("");
    } catch (error) {
      setResultado(mensajeAuth(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const registrarConCorreo = async () => {
    sonido();
    const email = authEmail.trim();
    const displayName = authName.trim() || email.split("@")[0] || "Jugador TKNOW";
    if (!email.includes("@") || authPassword.length < 6) {
      setResultado("Escribe correo válido y contraseña de mínimo 6 caracteres.");
      return;
    }

    setAuthBusy(true);
    setResultado("Creando registro en Firebase...");
    try {
      const user = await registerWithEmail({ email, password: authPassword, displayName });
      await entrarConUsuarioFirebase(user, "Registro");
      setResultado("");
    } catch (error) {
      setResultado(mensajeAuth(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const iniciarConCorreoRegistrado = async () => {
    sonido();
    const email = authEmail.trim();
    if (!email.includes("@") || authPassword.length < 6) {
      setResultado("Escribe tu correo y contraseña para iniciar sesión.");
      return;
    }

    setAuthBusy(true);
    setResultado("Verificando cuenta...");
    try {
      const user = await loginWithEmail({ email, password: authPassword });
      await entrarConUsuarioFirebase(user, "Correo");
      setResultado("");
    } catch (error) {
      setResultado(mensajeAuth(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const abrirNivel = (id) => {
    sonido();

    if (!esAdmin && vidas === 0) {
      setResultado("Recarga vidas antes de entrar a otro reto");
      return;
    }

    if (id > 1 && !nivelesCompletados.includes(id - 1)) {
      setResultado(`Completa primero el nivel ${id - 1}`);
      return;
    }

    const detalle = niveles.find((item) => item.id === id) || nivel;
    setNivelActual(id);
    setNivelSeleccionado(id);
    setResultado("");
    setRespuestaElegida("");
    setMascotLine(`Estoy listo para acompañarte en ${detalle.titulo}.`);
    setPantalla("nivel-detalle");
  };

  const responder = (opcion) => {
    if (respuestaElegida) return;

    sonido();
    const retoActivo = retosNivel[indiceReto] || {
      tipo: "multiple",
      titulo: nivel.titulo,
      pregunta: nivel.pregunta,
      opciones: nivel.opciones,
      correcta: nivel.correcta,
      explicacion: nivel.dato,
    };

    const registrarTema = (acierto) => {
      setRendimiento((actual) => {
        const tema = nivel.titulo;
        const datos = actual[tema] ?? { correctas: 0, total: 0 };
        return {
          ...actual,
          [tema]: {
            correctas: datos.correctas + (acierto ? 1 : 0),
            total: datos.total + 1,
          },
        };
      });
    };

    const acierto = opcion === retoActivo.correcta;

    if (acierto) {
      const yaCompletado = nivelesCompletados.includes(nivel.id);
      const nuevoCombo = combo + 1;
      const bonusCombo = nuevoCombo >= 3 ? Math.min(20, nuevoCombo * 4) : 0;
      const gananciaXp = yaCompletado ? 5 : nivel.xp + (nuevoCombo >= 3 ? 5 : 0);

      setRespuestaElegida(opcion);
      setCombo(nuevoCombo);
      setResultado(
        nuevoCombo >= 3
          ? `Correcto: ${retoActivo.explicacion} • ¡COMBO x${nuevoCombo}! +${bonusCombo} monedas.`
          : `Correcto: ${retoActivo.explicacion}`
      );
      setMonedas((actual) => actual + (yaCompletado ? 5 : nivel.recompensa) + bonusCombo);
      setXp((actual) => Math.min(200, actual + gananciaXp));
      setRacha((actual) => actual + 1);
      setMascota((actual) => ({
        ...actual,
        energia: Math.min(100, actual.energia + 6),
        felicidad: Math.min(100, actual.felicidad + 5),
      }));
      triggerFeedback("xp", `+${gananciaXp} XP ✨`, { mascotText: nuevoCombo >= 3 ? `¡Combo x${nuevoCombo}!` : "¡Eso estuvo brutal!" });
      registrarTema(true);

      if (retosNivel.length > 1 && indiceReto < retosNivel.length - 1) {
        setTimeout(() => {
          setIndiceReto((actual) => actual + 1);
          setRespuestaElegida("");
          setResultado("");
        }, 900);
        return;
      }

      setNivelesCompletados((actual) =>
        actual.includes(nivel.id) ? actual : [...actual, nivel.id]
      );
      setMisionesDiarias((actual) =>
        actual.map((mision) =>
          mision.id === "racha" && nuevoCombo >= 3 ? { ...mision, completado: true } : mision
        )
      );
      return;
    }

    if (escudos > 0) {
      setEscudos((actual) => actual - 1);
      setCombo(0);
      setRespuestaElegida(opcion);
      setResultado("Tu escudo bloqueó el error. Revisa la pista y vuelve a intentarlo.");
      triggerFeedback("warning", "Pista: mira otra vez 👀", { mascotText: "No pasa nada, revisemos juntos." });
      return;
    }

    setCombo(0);
    setRespuestaElegida(opcion);
    setResultado(`Casi. La respuesta correcta era ${retoActivo.correcta}.`);
    setRacha(0);
    triggerFeedback("warning", "Sigue intentándolo 💪", { mascotText: "¡Quédate tranquilo! La próxima va." });
    registrarTema(false);
    if (!esAdmin) setVidas((actual) => Math.max(0, actual - 1));
  };

  const intentarOtraVez = () => {
    setRespuestaElegida("");
    setResultado("");
  };

  const comprarObjeto = (objeto) => {
    sonido();

    if (!esAdmin && monedas < objeto.precio) {
      setResultado("Necesitas más monedas para comprar eso");
      triggerFeedback("warning", "Faltan monedas 💸", { mascotText: "Tú puedes. Solo falta un poco más." });
      return;
    }

    if (!esAdmin) setMonedas((actual) => actual - objeto.precio);

    if (objeto.id === "vidas") setVidas(5);
    if (objeto.id === "pista") setPistas((actual) => actual + 1);
    if (objeto.id === "escudo") setEscudos((actual) => actual + 1);
    if (objeto.id === "bonus") setXp((actual) => Math.min(200, actual + 20));

    setResultado(`${objeto.icono} ${objeto.nombre} comprado`);
    triggerFeedback("success", `${objeto.icono} ${objeto.nombre}`, { mascotText: "¡Compra lista! Eso te ayuda a seguir." });
  };

  const usarPista = () => {
    sonido();

    if (pistas === 0) {
      setResultado("Compra pistas en la tienda para usar esta ayuda");
      return;
    }

    setPistas((actual) => actual - 1);
    setResultado(`Pista: la respuesta correcta es ${nivel.correcta}`);
  };

  const recargarVidas = () => {
    sonido();

    if (esAdmin) {
      setResultado("Como creador tienes vidas infinitas");
      return;
    }

    if (vidas === 5) {
      setResultado("Ya tienes todas tus vidas");
      return;
    }

    if (monedas < 30) {
      setResultado("Te faltan monedas para recargar vidas");
      return;
    }

    setMonedas((actual) => actual - 30);
    setVidas(5);
    setResultado("❤️ Vidas recargadas");
  };

  const reiniciarProgreso = () => {
    sonido();
    setVidas(5);
    setMonedas(120);
    setXp(40);
    setNivelesCompletados([]);
    setNivelActual(1);
    setPistas(0);
    setEscudos(0);
    setRacha(0);
    setRendimiento({});
    setTorneoRonda(0);
    setTorneoPuntajes({ jugador: 0, Luna: 0, Nova: 0, Cosmo: 0 });
    setMascota({ nombre: "Tiko", energia: 70, felicidad: 82 });
    setRespuestaElegida("");
    setResultado("Progreso reiniciado");
  };

  const siguienteNivel = () => {
    const siguiente = nivel.id + 1;

    if (siguiente > niveles.length) {
      cambiarPantalla("logros");
      return;
    }

    abrirNivel(siguiente);
  };

  const comenzarNivelSeleccionado = () => {
    if (!nivelSeleccionado) return;
    iniciarCargaNivel(nivelSeleccionado);
  };

  const avanzarSubnivel = (idNivel) => {
    setProgresoSubnivel((actual) => {
      const siguiente = (actual[idNivel] ?? 0) + 1;
      return {
        ...actual,
        [idNivel]: Math.min(siguiente, (niveles.find((item) => item.id === idNivel)?.subniveles?.length ?? 1)),
      };
    });

    setMisionesCompletadas((actual) =>
      actual.includes(idNivel) ? actual : [...actual, idNivel]
    );

    setSubnivelActual((actual) => actual + 1);
    setMascotLine("¡Sigue así! Ya casi terminas la misión.");
    setResultado("Subnivel completado. La ruta del aprendizaje sigue avanzando.");
  };

  const generarRetoIA = () => {
    sonido();
    const indice = (racha + completados + torneoRonda + Object.keys(rendimiento).length) % bancoIA.length;
    const actividad = bancoIA.find((item) => item.tema === temaDebil) || bancoIA[indice];
    setRetoIA({ ...actividad, id: `${actividad.id}-${Date.now()}` });
    setRespuestaElegida("");
    setResultado(`IA TKNOW creó una actividad de ${actividad.tema} para ti.`);
    setPantalla("ia");
  };

  const responderPreguntaLibre = () => {
    const pregunta = consultaIA.trim();
    if (!pregunta) return;

    const texto = pregunta.toLowerCase();
    let respuesta = `Buena pregunta. Según tu perfil, tu tema para reforzar ahora es ${temaDebil}.`;

    if (texto.includes("racha")) {
      respuesta = `Tu racha actual es ${racha} y tu mejor racha guardada es ${mejorRacha}. Para subirla, responde retos IA seguidos sin fallar.`;
    } else if (texto.includes("xp") || texto.includes("nivel")) {
      respuesta = `Tienes ${xp} XP, rango ${rango} y completaste ${completados} de ${niveles.length} niveles.`;
    } else if (texto.includes("mascota") || texto.includes("tiko")) {
      respuesta = `${mascota.nombre} tiene ${mascota.energia}% de energía y ${mascota.felicidad}% de felicidad. Entrenar con IA la hace mejorar.`;
    } else if (texto.includes("torneo")) {
      respuesta = "Puedes crear torneos desde el menú. Ganas puntos por respuesta correcta y bonus por racha.";
    } else if (texto.includes("calendario") || texto.includes("agenda")) {
      respuesta = "En Agenda ves eventos en tiempo real y puedes activar recordatorios que quedan en tus notificaciones.";
    } else if (texto.includes("base") || texto.includes("datos") || texto.includes("correo")) {
      respuesta = `Tu perfil activo es ${tipoPerfil}. ID guardado: ${perfilId}. Tus datos se guardan en la base local del navegador.`;
    } else if (texto.includes("explica") || texto.includes("ayuda")) {
      respuesta = `Te explico simple: practica ${temaDebil}, usa pistas si dudas y mira Estadísticas para ver dónde fallas más.`;
    }

    setChatIA((actual) => [
      ...actual,
      { rol: "usuario", texto: pregunta },
      { rol: "ia", texto: respuesta },
    ]);
    setConsultaIA("");
  };

  const responderRetoIA = (opcion) => {
    if (respuestaElegida) return;

    sonido();
    const acierto = opcion === retoIA.correcta;
    setRespuestaElegida(opcion);
    setRendimiento((actual) => {
      const datos = actual[retoIA.tema] ?? { correctas: 0, total: 0 };
      return {
        ...actual,
        [retoIA.tema]: {
          correctas: datos.correctas + (acierto ? 1 : 0),
          total: datos.total + 1,
        },
      };
    });

    if (acierto) {
      setRacha((actual) => actual + 1);
      setXp((actual) => Math.min(200, actual + 18));
      setMonedas((actual) => actual + 18);
      setMascota((actual) => ({
        ...actual,
        energia: Math.min(100, actual.energia + 8),
        felicidad: Math.min(100, actual.felicidad + 8),
      }));
      setResultado(`Excelente. La IA subió la dificultad en ${retoIA.tema}.`);
      return;
    }

    setRacha(0);
    if (!esAdmin) setVidas((actual) => Math.max(0, actual - 1));
    setResultado(`La IA detectó que debes practicar ${retoIA.tema}. Pista: ${retoIA.pista}`);
  };

  const iniciarTorneo = () => {
    sonido();
    setTorneoRonda(1);
    setTorneoPuntajes({ jugador: 0, Luna: 0, Nova: 0, Cosmo: 0 });
    setRetoIA(bancoIA[0]);
    setRespuestaElegida("");
    setResultado("Torneo creado. Responde rápido para subir en la tabla.");
    setPantalla("torneo");
  };

  const responderTorneo = (opcion) => {
    if (respuestaElegida || torneoRonda === 0) return;

    sonido();
    const acierto = opcion === retoIA.correcta;
    const bonusRacha = acierto ? Math.min(15, racha * 3) : 0;
    const puntosJugador = acierto ? 100 + bonusRacha : 20;
    const botScores = rivales.reduce((acc, rival, index) => {
      acc[rival.nombre] = 60 + ((torneoRonda + index + completados) % 4) * 18;
      return acc;
    }, {});

    setRespuestaElegida(opcion);
    setTorneoPuntajes((actual) => ({
      jugador: actual.jugador + puntosJugador,
      Luna: actual.Luna + botScores.Luna,
      Nova: actual.Nova + botScores.Nova,
      Cosmo: actual.Cosmo + botScores.Cosmo,
    }));

    if (acierto) {
      setRacha((actual) => actual + 1);
      setResultado(`Ronda ${torneoRonda}: correcto. +${puntosJugador} puntos.`);
    } else {
      setRacha(0);
      setResultado(`Ronda ${torneoRonda}: respuesta correcta: ${retoIA.correcta}.`);
      if (!esAdmin) setVidas((actual) => Math.max(0, actual - 1));
    }
  };

  const siguienteRondaTorneo = () => {
    if (torneoRonda >= 3) {
      const totalJugador = torneoPuntajes.jugador;
      const maxRival = Math.max(torneoPuntajes.Luna, torneoPuntajes.Nova, torneoPuntajes.Cosmo);
      if (totalJugador >= maxRival) {
        setMonedas((actual) => actual + 80);
        setNotificaciones((actual) => ["Ganaste el torneo y recibiste 80 monedas.", ...actual]);
      }
      setResultado(totalJugador >= maxRival ? "Ganaste el torneo TKNOW." : "Torneo terminado. La IA te dejó un plan de práctica.");
      setTorneoRonda(0);
      return;
    }

    const siguiente = torneoRonda + 1;
    setTorneoRonda(siguiente);
    setRetoIA(bancoIA[siguiente % bancoIA.length]);
    setRespuestaElegida("");
    setResultado(`Ronda ${siguiente} lista.`);
  };

  const prepararDesafioArcade = (desafio) => {
    setDesafioArcade(desafio);
    setRespuestaElegida("");
    setSecuenciaOrden([]);
    setMemoriaElegidas([]);
    setMemoriaEncontradas([]);

    if (desafio.parejas) {
      const cartas = desafio.parejas.flatMap(([concepto, relacion], index) => [
        { id: `${desafio.id}-${index}-a`, pareja: index, texto: concepto },
        { id: `${desafio.id}-${index}-b`, pareja: index, texto: relacion },
      ]);
      setCartasMemoria(mezclar(cartas));
    } else {
      setCartasMemoria([]);
    }
  };

  const abrirArcade = () => {
    sonido();
    prepararDesafioArcade(desafiosArcade[(completados + racha + torneoRonda) % desafiosArcade.length]);
    setResultado("Gira la ruleta para elegir una modalidad.");
    setPantalla("arcade");
  };

  const girarRuleta = () => {
    sonido();
    const indice = (giroRuleta + racha + completados + 1) % desafiosArcade.length;
    const siguiente = desafiosArcade[indice];
    setGiroRuleta((actual) => actual + 1);
    prepararDesafioArcade(siguiente);
    setResultado(`La ruleta eligió: ${siguiente.modo}.`);
  };

  const registrarArcade = (acierto) => {
    setRendimiento((actual) => {
      const datos = actual[desafioArcade.tema] ?? { correctas: 0, total: 0 };
      return {
        ...actual,
        [desafioArcade.tema]: {
          correctas: datos.correctas + (acierto ? 1 : 0),
          total: datos.total + 1,
        },
      };
    });

    if (acierto) {
      setRacha((actual) => actual + 1);
      setMonedas((actual) => actual + desafioArcade.premio);
      setXp((actual) => Math.min(200, actual + desafioArcade.xp));
      setResultado(`Muy bien. Ganaste ${desafioArcade.premio} monedas y ${desafioArcade.xp} XP.`);
      return;
    }

    setRacha(0);
    if (!esAdmin) setVidas((actual) => Math.max(0, actual - 1));
    setResultado("Buen intento. Gira otra vez o prueba una modalidad distinta.");
  };

  const responderArcade = (opcion) => {
    if (respuestaElegida) return;
    sonido();
    setRespuestaElegida(opcion);
    registrarArcade(opcion === desafioArcade.correcta);
  };

  const elegirPasoOrden = (opcion) => {
    if (respuestaElegida || secuenciaOrden.includes(opcion)) return;
    sonido();
    const nuevaSecuencia = [...secuenciaOrden, opcion];
    setSecuenciaOrden(nuevaSecuencia);

    if (nuevaSecuencia.length !== desafioArcade.correcta.length) return;

    const acierto = nuevaSecuencia.every((paso, index) => paso === desafioArcade.correcta[index]);
    setRespuestaElegida(nuevaSecuencia.join(" > "));
    registrarArcade(acierto);
  };

  const elegirCartaMemoria = (carta) => {
    if (respuestaElegida || memoriaElegidas.length === 2 || memoriaEncontradas.includes(carta.pareja) || memoriaElegidas.some((item) => item.id === carta.id)) return;
    sonido();
    const nuevasElegidas = [...memoriaElegidas, carta];
    setMemoriaElegidas(nuevasElegidas);

    if (nuevasElegidas.length < 2) return;

    const acierto = nuevasElegidas[0].pareja === nuevasElegidas[1].pareja;
    if (acierto) {
      const encontradas = [...memoriaEncontradas, carta.pareja];
      setMemoriaEncontradas(encontradas);
      setMemoriaElegidas([]);

      if (encontradas.length === desafioArcade.parejas.length) {
        setRespuestaElegida("memoria-completa");
        registrarArcade(true);
      } else {
        setResultado("Pareja encontrada. Sigue buscando las que faltan.");
      }
      return;
    }

    setResultado("No forman pareja. Mira bien las relaciones y prueba otra vez.");
    setTimeout(() => setMemoriaElegidas([]), 850);
  };

  const reiniciarArcade = () => {
    sonido();
    prepararDesafioArcade(desafioArcade);
    setResultado("Modalidad reiniciada.");
  };

  const alimentarMascota = () => {
    sonido();
    if (!esAdmin && monedas < 15) {
      setResultado("Necesitas 15 monedas para alimentar a Tiko.");
      return;
    }
    if (!esAdmin) setMonedas((actual) => actual - 15);
    setMascota((actual) => ({
      ...actual,
      energia: Math.min(100, actual.energia + 18),
      felicidad: Math.min(100, actual.felicidad + 12),
    }));
    setResultado("Tiko está más feliz y te acompañará en los retos.");
  };

  return (
    <div className="app" style={estilosApariencia}>
      <div className="fx-layer" aria-live="polite">
        {fxLayer.map(({ id, kind, text }) => (
          <div key={id} className={`floating-toast ${kind}`}>
            {text}
          </div>
        ))}
      </div>

      <div className="mascot-bubble" aria-live="polite">
        <span className="mascot-emoji">🐾</span>
        <span>{mascotLine}</span>
      </div>

      <div className="stars"></div>
      <div className="star-field star-field-two"></div>
      <div className="nebula"></div>
      {pantalla === "inicio" && (
        <div className="screen login-screen">
          <div className="demo-pill">Demo educativa · TKNOW</div>

          <div className="brand-orbit login-orbit" aria-hidden="true">
            <span>🧠</span>
          </div>
          <h1 className="titulo">TKNOW</h1>
          <p className="subtitulo">Una aventura de aprendizaje con retos, progreso, IA y perfiles guardados.</p>

          <div className="login-stats">
            <span>{niveles.length} niveles</span>
            <span>Progreso {progreso}%</span>
          </div>

          <button
            className="google-login"
            onClick={iniciarConGoogle}
            disabled={authBusy}
          >
            <span className="google-mark">G</span>
            Iniciar con Google
          </button>

          <button
            className="guest-login"
            onClick={() => {
              setAuthPanel(authPanel === "registro" ? "" : "registro");
              setResultado("");
            }}
            disabled={authBusy}
          >
            Crear cuenta con correo
          </button>

          {authPanel === "registro" && (
            <div className="email-login google-panel">
              <label htmlFor="auth-name">Nombre</label>
              <input
                id="auth-name"
                value={authName}
                onChange={(event) => setAuthName(event.target.value)}
                placeholder="Tu nombre"
                aria-label="Nombre para registrar perfil"
              />
              <label htmlFor="auth-email">Correo</label>
              <input
                id="auth-email"
                type="email"
                value={authEmail}
                onChange={(event) => setAuthEmail(event.target.value)}
                placeholder="tu-correo@ejemplo.com"
                aria-label="Correo para registrar perfil"
              />
              <label htmlFor="auth-password">Contraseña</label>
              <input
                id="auth-password"
                type="password"
                value={authPassword}
                onChange={(event) => setAuthPassword(event.target.value)}
                placeholder="Mínimo 6 caracteres"
                aria-label="Contraseña para registrar perfil"
              />
              <button className="secondary-btn" onClick={registrarConCorreo} disabled={authBusy}>
                Registrarme
              </button>
              <button className="text-login" onClick={iniciarConCorreoRegistrado} disabled={authBusy}>
                Ya tengo cuenta, iniciar sesión
              </button>
            </div>
          )}

          <button className="text-login" onClick={entrarComoInvitado} disabled={authBusy}>
            Probar como invitado
          </button>

          {resultado && <p className="mensaje">{resultado}</p>}
        </div>
      )}

      {pantalla === "intro" && (
        <div className="screen intro-screen">
          <div className="intro-brand" aria-label="TKNOW">
            {"TKNOW".split("").map((letra, index) => (
              <span key={`${letra}-${index}`} style={{ animationDelay: `${index * 0.08}s` }}>
                {letra}
              </span>
            ))}
          </div>

          <div className="intro-orbit-scene" aria-hidden="true">
            <div className="learning-core">IA</div>
            <span className="orbit-node node-one">XP</span>
            <span className="orbit-node node-two">Quiz</span>
            <span className="orbit-node node-three">Logros</span>
          </div>

          <p className="intro-copy">Cargando tu ruta inteligente de aprendizaje...</p>

          <button className="skip-intro" onClick={() => cambiarPantalla("menu")}>
            Entrar ahora
          </button>
        </div>
      )}

      {pantalla === "menu" && (
        <div className="screen menu-screen">
          <div className="dashboard-nav">
            <strong className="dashboard-logo">TKNOW!</strong>
            <button className="dashboard-tab active">Casa</button>
            <button className="dashboard-tab" onClick={generarRetoIA}>Descubrir</button>
            <button className="dashboard-tab" onClick={() => cambiarPantalla("estadisticas")}>Informes</button>
            <button className="dashboard-create" onClick={generarRetoIA}>Crear</button>
          </div>

          <div className="topbar" aria-label="Recursos del jugador">
            <button className="info-box" onClick={() => cambiarPantalla("tienda")}>
              💰 {monedasVista}
            </button>
            <button className="info-box" onClick={recargarVidas}>
              ❤️ {vidasVista}
            </button>
            <button className="info-box" onClick={() => cambiarPantalla("tienda")}>
              💡 {pistas}
            </button>
          </div>

          <div className="perfil">
            <div className="profile-badge">🚀</div>
            <div>
              <p className="eyebrow">Bienvenido</p>
              <h2>{jugador}</h2>
              <p>{rango} {esAdmin ? "· Admin infinito" : ""}</p>
            </div>
          </div>

          <button className="pet-panel" onClick={() => cambiarPantalla("mascota")}>
            <span className="pet-face">🐾</span>
            <span>
              <strong>{mascota.nombre}</strong>
              Energía {mascota.energia}% · Racha {racha}
            </span>
          </button>

          <div className="xp-box" aria-label="Progreso de experiencia">
            <div className="xp-header">
              <span>⭐ Experiencia</span>
              <strong>{xp}/200 XP</strong>
            </div>
            <div className="xp-bar">
              <div className="xp-fill" style={{ width: `${Math.min(100, (xp / 200) * 100)}%` }}></div>
            </div>
          </div>

          <div className="mission-strip">
            <span>Ruta {progreso}%</span>
            <span>{completados}/{niveles.length} niveles</span>
            <span>{misiones.filter((mision) => mision.activo).length}/{misiones.length} logros</span>
          </div>

          <div className="story-banner">
            <span className="story-badge">Núcleo del conocimiento</span>
            <strong>{nivel.titulo}: misión activa</strong>
            <p>{historiaActual}</p>
          </div>

          <div className="event-map-card">
            <div className="section-header">
              <strong>Evento del mapa</strong>
              <span>{eventoMapa.icono} {eventoMapa.titulo}</span>
            </div>
            <p>{eventoMapa.texto}</p>
            <div className="event-card-actions">
              <button className="tool-btn" onClick={reclamarEventoMapa}>Reclamar bonus</button>
            </div>
          </div>

          <div className="daily-missions-card">
            <div className="section-header">
              <strong>Misiones diarias</strong>
              <span>{misionesDiarias.filter((mision) => mision.completado).length}/{misionesDiarias.length}</span>
            </div>
            <div className="daily-list">
              {misionesDiarias.map((mision) => (
                <div key={mision.id} className={`daily-mission ${mision.completado ? "done" : ""}`}>
                  <span>{mision.completado ? "✅" : "◻️"}</span>
                  <strong>{mision.titulo}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="routes-card">
            <div className="section-header">
              <strong>Rutas de conocimiento</strong>
              <span>Conexiones</span>
            </div>
            <div className="route-list">
              {rutasConocimiento.map((ruta) => (
                <div key={ruta.nombre} className="route-item">
                  <strong>{ruta.nombre}</strong>
                  <small>{ruta.descripcion}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="dominio-card">
            <div className="section-header">
              <strong>Dominio</strong>
              <span>{dominioPorTema.length ? "Tu progreso" : "Sin datos aún"}</span>
            </div>
            <div className="dominio-list">
              {dominioPorTema.length === 0 ? (
                <span className="empty-state">Completa una misión para ver tu dominio por tema.</span>
              ) : (
                dominioPorTema.slice(0, 3).map(({ tema, porcentaje, estado }) => (
                  <div key={tema} className="dominio-row">
                    <div>
                      <strong>{tema}</strong>
                      <small>{estado}</small>
                    </div>
                    <span>{porcentaje}%</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="participation-quick">
            <div>
              <strong>Participación activa</strong>
              <span>{nivelParticipacion} · {participaciones} participaciones</span>
            </div>
            <button className="tool-btn" onClick={() => {
              generarParticipacion();
              setPantalla("participar");
            }}>Participar</button>
          </div>

          <div className="ai-coach">
            <div>
              <strong>IA TKNOW recomienda {recomendacionIA.tema}</strong>
              <span>Detecté que puedes practicar con una actividad tipo {recomendacionIA.tipo}.</span>
            </div>
            <button className="tool-btn" onClick={generarRetoIA}>Crear reto</button>
          </div>

          <div className="appearance-card" aria-label="Personalizar apariencia">
            <div>
              <strong>Mostrar como antes, a tu estilo</strong>
              <span>Color {temaActivo.nombre} · Letra {apariencia.tamanoLetra}%</span>
            </div>
            <div className="color-dots">
              {temasApariencia.map((tema) => (
                <button
                  key={tema.id}
                  className={`color-dot ${tema.id === apariencia.tema ? "active" : ""}`}
                  style={{ background: tema.color }}
                  onClick={() => setApariencia((actual) => ({ ...actual, tema: tema.id }))}
                  aria-label={`Usar color ${tema.nombre}`}
                />
              ))}
            </div>
            <label className="font-slider">
              <span>Tamaño de letra</span>
              <input
                type="range"
                min="90"
                max="118"
                step="2"
                value={apariencia.tamanoLetra}
                onChange={(event) => setApariencia((actual) => ({ ...actual, tamanoLetra: Number(event.target.value) }))}
              />
            </label>
          </div>

          <h1 className="titulo mapa-title">Galaxia TKNOW</h1>

          <div className="mapa" aria-label="Mapa de niveles">
            {niveles.map((item) => {
              const bloqueado = item.id > 1 && !nivelesCompletados.includes(item.id - 1);
              const completado = nivelesCompletados.includes(item.id);

              return (
              <button
                key={item.id}
                className={`planeta planeta${item.id} ${bloqueado ? "locked" : ""} ${completado ? "done" : ""}`}
                onClick={() => abrirNivel(item.id)}
              >
                <span>{item.icono}</span>
                <strong>{item.titulo}</strong>
                <small>{bloqueado ? "Bloqueado" : completado ? "Completado" : `Nivel ${item.id}`}</small>
              </button>
              );
            })}
          </div>

          {resultado && <p className="mensaje">{resultado}</p>}

          <div className="bottom-menu">
            <button className="mini-button" onClick={iniciarTorneo}>
              🏁
              <span>Torneo</span>
            </button>
            <button className="mini-button" onClick={generarRetoIA}>
              🤖
              <span>IA</span>
            </button>
            <button className="mini-button" onClick={abrirArcade}>
              🎡
              <span>Juegos</span>
            </button>
            <button className="mini-button" onClick={() => {
              generarParticipacion();
              setPantalla("participar");
            }}>
              🗣️
              <span>Participar</span>
            </button>
            <button className="mini-button" onClick={() => cambiarPantalla("chat")}>
              💬
              <span>Chat</span>
            </button>
            <button className="mini-button" onClick={() => cambiarPantalla("tienda")}>
              🛒
              <span>Tienda</span>
            </button>
            <button className="mini-button" onClick={() => cambiarPantalla("logros")}>
              🏆
              <span>Logros</span>
            </button>
            <button className="mini-button" onClick={() => cambiarPantalla("ajustes")}>
              ⚙️
              <span>Ajustes</span>
            </button>
            <button className="mini-button" onClick={() => cambiarPantalla("calendario")}>
              📅
              <span>Agenda</span>
            </button>
            <button className="mini-button" onClick={() => cambiarPantalla("estadisticas")}>
              📊
              <span>Stats</span>
            </button>
          </div>

          <div className="reports-panel">
            <h2>Últimos informes</h2>
            <button onClick={() => cambiarPantalla("estadisticas")}>Sistema nervioso · {precision}%</button>
            <button onClick={() => cambiarPantalla("estadisticas")}>Ruta de niveles · {completados}/{niveles.length}</button>
            <button onClick={() => cambiarPantalla("estadisticas")}>Racha activa · {racha}</button>
            <button className="report-link" onClick={() => cambiarPantalla("estadisticas")}>Ver todos</button>
          </div>
        </div>
      )}

      {pantalla === "nivel-detalle" && nivelDetalle && (
        <div className="screen nivel-screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Nivel {nivelDetalle.id}</h1>
          </div>

          <div className="level-details-card">
            <div className="story-badge">{nivelDetalle.planeta || "NOVA"}</div>
            <h2>{nivelDetalle.icono} {nivelDetalle.titulo}</h2>
            <p>{nivelDetalle.descripcion}</p>
            <div className="detail-meta">
              <span>{nivelDetalle.subniveles.length} subniveles</span>
              <span>1 misión final</span>
              <span>+{nivelDetalle.xp ?? 20} XP</span>
            </div>
            <div className="detail-progress">
              <span>Progreso</span>
              <strong>{nivelDetalle.porcentaje ?? 0}%</strong>
            </div>
            <div className="stars-row">⭐ ⭐ ⭐</div>
          </div>

          <div className="sublevel-list">
            {nivelDetalle.subniveles.map((subnivel, index) => {
              const completado = index < (nivelDetalle.avance ?? 0);
              return (
                <button
                  key={`${subnivel.nombre}-${index}`}
                  className={`sublevel-item ${completado ? "done" : ""}`}
                  type="button"
                  onClick={() => avanzarSubnivel(nivelDetalle.id)}
                >
                  <span>{subnivel.icono}</span>
                  <div>
                    <strong>{subnivel.nombre}</strong>
                    <small>{subnivel.descripcion}</small>
                  </div>
                  <em>{completado ? "✓" : `${index + 1}`}</em>
                </button>
              );
            })}
          </div>

          <div className="mission-card">
            <strong>{nivelDetalle.misionFinal?.titulo || "Misión final"}</strong>
            <p>{nivelDetalle.misionFinal?.descripcion || "Completa la misión para cerrar la ruta."}</p>
          </div>

          {nivelDetalle.portal && (
            <button className="secondary-btn" onClick={() => activarPortal(nivelDetalle.id)}>
              Abrir portal de conexión
            </button>
          )}
          <button className="comprar-btn" onClick={comenzarNivelSeleccionado}>COMENZAR MISIÓN</button>
          <button className="volver-btn" onClick={() => cambiarPantalla("menu")}>Volver al mapa</button>
        </div>
      )}

      {pantallaCarga && (
        <div className="screen loading-screen">
          <div className="loading-scene">
            <div className="loading-planet">🪐</div>
            <div className="loading-orbit" aria-hidden="true"></div>
            <div className="loading-mascot">🐾</div>
            <div className="loading-bar">
              <span style={{ width: "78%" }}></span>
            </div>
            <div className="loading-step">PREPARANDO MISIÓN...</div>
            <div className="microfact-box">
              <strong>💡 ¿SABÍAS QUE...?</strong>
              <p>{nivelDetalle?.microdato || "Los pequeños descubrimientos hacen grandes aprendizajes."}</p>
            </div>
          </div>
        </div>
      )}

      {pantalla === "nivel" && (
        <div className="screen nivel-screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>
              Nivel {nivel.id} {nivel.icono}
            </h1>
          </div>

          <div className="level-tools">
            <span>💡 {pistas}</span>
            <span>🛡️ {escudos}</span>
            <button className="tool-btn" onClick={usarPista}>Usar pista</button>
          </div>

          <div className="pregunta-box">
            <span>{nivel.titulo} · {retosNivel[indiceReto]?.titulo || "Reto"}</span>
            <h2>{retosNivel[indiceReto]?.pregunta || nivel.pregunta}</h2>
          </div>

          <div className="explanation-block">
            <button className="secondary-btn" onClick={() => setMostrarExplicacion((actual) => !actual)}>
              {mostrarExplicacion ? "Ocultar explicación" : "¿Por qué?"}
            </button>
            {mostrarExplicacion && (
              <div className="explanation-panel">
                <strong>Explicación rápida</strong>
                <p>{retosNivel[indiceReto]?.explicacion || nivel.dato}</p>
              </div>
            )}
          </div>

          <div className="travel-card">
            <span>Viaje entre niveles</span>
            <strong>{nivel.titulo} → siguiente punto de control</strong>
            <p>{historiaActual}</p>
          </div>

          <div className="respuestas" aria-label="Opciones de respuesta">
            {(retosNivel[indiceReto]?.opciones || nivel.opciones).map((opcion) => {
              const esCorrecta = opcion === (retosNivel[indiceReto]?.correcta || nivel.correcta);
              const seleccionada = respuestaElegida === opcion;
              const claseEstado = respuestaElegida && esCorrecta ? "correcta" : seleccionada ? "incorrecta" : "";

              return (
                <button
                  key={opcion}
                  className={`respuesta-btn ${claseEstado}`}
                  onClick={() => responder(opcion)}
                  disabled={vidas === 0 || Boolean(respuestaElegida)}
                >
                  {opcion}
                </button>
              );
            })}
          </div>

          {vidas === 0 && (
            <button className="comprar-btn" onClick={recargarVidas}>
              Recargar vidas por 30 monedas
            </button>
          )}

          {resultado && <p className="resultado">{resultado}</p>}

          <div className="level-actions">
            {respuestaElegida && respuestaElegida !== nivel.correcta && vidas > 0 && (
              <button className="secondary-btn" onClick={intentarOtraVez}>
                Intentar otra vez
              </button>
            )}
            {respuestaElegida === nivel.correcta && (
              <button className="comprar-btn" onClick={siguienteNivel}>
                {nivel.id === niveles.length ? "Ver logros" : "Siguiente nivel"}
              </button>
            )}
            <button className="volver-btn" onClick={() => cambiarPantalla("menu")}>
              Volver al mapa
            </button>
          </div>
        </div>
      )}

      {pantalla === "portal" && portalActual && (
        <div className="screen nivel-screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>←</button>
            <h1>Portal TKNOW</h1>
          </div>

          <div className="portal-card">
            <span className="story-badge">Conexión</span>
            <h2>{portalActual.titulo}</h2>
            <p>{portalActual.descripcion}</p>
            <div className="portal-question">
              <strong>{portalActual.pregunta}</strong>
            </div>
          </div>

          <div className="respuestas" aria-label="Respuesta del portal">
            {portalActual.opciones.map((opcion) => (
              <button
                key={opcion}
                className={`respuesta-btn ${respuestaElegida === opcion ? "incorrecta" : ""}`}
                onClick={() => {
                  const acierto = opcion === portalActual.correcta;
                  setRespuestaElegida(opcion);
                  if (acierto) {
                    setMonedas((actual) => actual + 25);
                    setXp((actual) => Math.min(200, actual + 18));
                    setMascotLine("¡Portal superado! La conexión entre temas quedó reforzada.");
                    setResultado(`✅ Correcto: ${portalActual.pista}`);
                    triggerFeedback("success", "Portal desbloqueado ✨", { mascotText: "¡Vas muy bien!" });
                    setPortalActual(null);
                    setPantalla("menu");
                    return;
                  }
                  setResultado(`No era esa. Pista: ${portalActual.pista}`);
                  triggerFeedback("warning", "Pista del portal", { mascotText: "Revisa la idea principal." });
                }}
              >
                {opcion}
              </button>
            ))}
          </div>

          {resultado && <p className="resultado">{resultado}</p>}
        </div>
      )}

      {pantalla === "participar" && (
        <div className="screen nivel-screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>←</button>
            <h1>Participar</h1>
          </div>

          <div className="participation-hero">
            <span className="story-badge">MODO PARTICIPAR</span>
            <h2>{participacionActual.icono} {participacionActual.titulo}</h2>
            <p>{participacionActual.descripcion}</p>
            <div className="participation-meta">
              <span>{participacionActual.categoria}</span>
              <span>+{participacionActual.xp} XP</span>
            </div>
          </div>

          <div className="participation-categories">
            {['Clase', 'Exposición', 'Reunión', 'Grupo', 'Equipo', 'Evento'].map((categoria) => (
              <button
                key={categoria}
                className={`category-pill ${categoria === categoriaParticipacion ? 'active' : ''}`}
                onClick={() => setCategoriaParticipacion(categoria)}
              >
                {categoria}
              </button>
            ))}
          </div>

          <div className="decision-scenario">
            <span className="story-badge">¿Qué harías tú?</span>
            <h3>{situacionParticipacion.pregunta}</h3>
            <div className="respuestas">
              {situacionParticipacion.opciones.map((opcion) => (
                <button
                  key={opcion}
                  className="respuesta-btn"
                  onClick={() => {
                    const acierto = opcion === situacionParticipacion.correcta;
                    setResultado(acierto ? `Buena decisión: ${situacionParticipacion.explicacion}` : `Piénsalo así: ${situacionParticipacion.explicacion}`);
                    triggerFeedback(acierto ? "success" : "warning", acierto ? "Participación inteligente" : "Idea para crecer", { mascotText: acierto ? "Eso demuestra confianza" : "Cada elección enseña algo" });
                  }}
                >
                  {opcion}
                </button>
              ))}
            </div>
          </div>

          <div className="participation-actions">
            <button className="comprar-btn" onClick={registrarParticipacion}>✅ Lo hice</button>
            <button className="secondary-btn" onClick={generarParticipacion}>🔁 Otra misión</button>
            <button className="volver-btn" onClick={() => cambiarPantalla("menu")}>Volver</button>
          </div>

          <div className="stats-table">
            <div><span>Participaciones</span><strong>{participaciones}</strong></div>
            <div><span>Racha</span><strong>{participacionRacha}</strong></div>
            <div><span>Confianza</span><strong>{nivelParticipacion}</strong></div>
          </div>

          {resultado && <p className="resultado">{resultado}</p>}
        </div>
      )}

      {pantalla === "arcade" && (
        <div className="screen nivel-screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Zona de Juegos</h1>
          </div>

          <div className="roulette-panel">
            <div
              className="roulette-wheel"
              style={{ transform: `rotate(${giroRuleta * 82}deg)` }}
              aria-hidden="true"
            >
              {desafiosArcade.map((desafio) => (
                <span key={desafio.id}>{desafio.icono}</span>
              ))}
            </div>
            <div className="roulette-info">
              <strong>{desafioArcade.icono} {desafioArcade.modo}</strong>
              <span>{desafioArcade.tema} · premio {desafioArcade.premio} monedas</span>
            </div>
            <button className="comprar-btn" onClick={girarRuleta}>
              Girar ruleta
            </button>
          </div>

          <div className="pregunta-box arcade-question">
            <span>{desafioArcade.tema}</span>
            <h2>{desafioArcade.pregunta}</h2>
          </div>

          {desafioArcade.opciones && typeof desafioArcade.correcta === "string" && (
            <div className="respuestas arcade-options" aria-label="Opciones de juego">
              {desafioArcade.opciones.map((opcion) => {
                const esCorrecta = opcion === desafioArcade.correcta;
                const seleccionada = respuestaElegida === opcion;
                const claseEstado = respuestaElegida && esCorrecta ? "correcta" : seleccionada ? "incorrecta" : "";

                return (
                  <button
                    key={opcion}
                    className={`respuesta-btn ${claseEstado}`}
                    onClick={() => responderArcade(opcion)}
                    disabled={Boolean(respuestaElegida)}
                  >
                    {opcion}
                  </button>
                );
              })}
            </div>
          )}

          {Array.isArray(desafioArcade.correcta) && (
            <>
              <div className="order-track">
                {desafioArcade.correcta.map((_, index) => (
                  <span key={`paso-${index}`}>{secuenciaOrden[index] ?? index + 1}</span>
                ))}
              </div>
              <div className="respuestas arcade-options" aria-label="Pasos para ordenar">
                {desafioArcade.opciones.map((opcion) => (
                  <button
                    key={opcion}
                    className="respuesta-btn"
                    onClick={() => elegirPasoOrden(opcion)}
                    disabled={Boolean(respuestaElegida) || secuenciaOrden.includes(opcion)}
                  >
                    {opcion}
                  </button>
                ))}
              </div>
            </>
          )}

          {desafioArcade.parejas && (
            <div className="memory-grid" aria-label="Cartas de memoria">
              {cartasMemoria.map((carta) => {
                const visible = memoriaEncontradas.includes(carta.pareja) || memoriaElegidas.some((item) => item.id === carta.id);
                return (
                  <button
                    key={carta.id}
                    className={`memory-card ${visible ? "visible" : ""}`}
                    onClick={() => elegirCartaMemoria(carta)}
                    disabled={memoriaEncontradas.includes(carta.pareja) || Boolean(respuestaElegida)}
                  >
                    {visible ? carta.texto : "?"}
                  </button>
                );
              })}
            </div>
          )}

          {resultado && <p className="resultado">{resultado}</p>}

          <div className="level-actions">
            <button className="secondary-btn" onClick={reiniciarArcade}>
              Reintentar modalidad
            </button>
            <button className="volver-btn" onClick={() => cambiarPantalla("menu")}>
              Volver al mapa
            </button>
          </div>
        </div>
      )}

      {pantalla === "tienda" && (
        <div className="screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Tienda Espacial</h1>
          </div>

          <p className="shop-intro">Usa tus monedas para comprar ayudas y avanzar más rápido.</p>
          <div className="items-grid">
            {tienda.map((objeto) => (
              <button
                className="item-card"
                key={objeto.id}
                onClick={() => comprarObjeto(objeto)}
              >
                <strong>{objeto.icono} {objeto.nombre}</strong>
                <span>{objeto.detalle}</span>
                <small>{objeto.precio} monedas</small>
              </button>
            ))}
          </div>

          {resultado && <p className="mensaje">{resultado}</p>}
        </div>
      )}

      {pantalla === "ia" && (
        <div className="screen nivel-screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>IA TKNOW</h1>
          </div>

          <div className="ai-card">
            <span className="activity-type">{retoIA.icono} {retoIA.tipo}</span>
            <h2>{retoIA.pregunta}</h2>
            <p>Actividad personalizada de {retoIA.tema}. La IA cambia según tu desempeño.</p>
          </div>

          <div className="respuestas" aria-label="Opciones del reto IA">
            {retoIA.opciones.map((opcion) => {
              const esCorrecta = opcion === retoIA.correcta;
              const seleccionada = respuestaElegida === opcion;
              const claseEstado = respuestaElegida && esCorrecta ? "correcta" : seleccionada ? "incorrecta" : "";

              return (
                <button
                  key={opcion}
                  className={`respuesta-btn ${claseEstado}`}
                  onClick={() => responderRetoIA(opcion)}
                  disabled={Boolean(respuestaElegida)}
                >
                  {opcion}
                </button>
              );
            })}
          </div>

          {resultado && <p className="resultado">{resultado}</p>}

          <button className="comprar-btn" onClick={generarRetoIA}>
            Generar otra actividad
          </button>
        </div>
      )}

      {pantalla === "torneo" && (
        <div className="screen nivel-screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Torneo en vivo</h1>
          </div>

          <div className="tournament-status">
            <strong>{torneoRonda === 0 ? "Torneo terminado" : `Ronda ${torneoRonda}/3`}</strong>
            <span>Formato rápido tipo Kahoot con rivales IA.</span>
          </div>

          <div className="scoreboard">
            {[
              { nombre: jugador, avatar: esAdmin ? "👑" : "🚀", puntos: torneoPuntajes.jugador },
              ...rivales.map((rival) => ({ ...rival, puntos: torneoPuntajes[rival.nombre] })),
            ]
              .sort((a, b) => b.puntos - a.puntos)
              .map((item, index) => (
                <div className="score-row" key={item.nombre}>
                  <span>{index + 1}. {item.avatar} {item.nombre}</span>
                  <strong>{item.puntos}</strong>
                </div>
              ))}
          </div>

          {torneoRonda === 0 ? (
            <button className="comprar-btn" onClick={iniciarTorneo}>
              Crear torneo nuevo
            </button>
          ) : (
            <>
              <div className="pregunta-box">
                <span>{retoIA.tema}</span>
                <h2>{retoIA.pregunta}</h2>
              </div>

              <div className="respuestas">
                {retoIA.opciones.map((opcion) => {
                  const esCorrecta = opcion === retoIA.correcta;
                  const seleccionada = respuestaElegida === opcion;
                  const claseEstado = respuestaElegida && esCorrecta ? "correcta" : seleccionada ? "incorrecta" : "";

                  return (
                    <button
                      key={opcion}
                      className={`respuesta-btn ${claseEstado}`}
                      onClick={() => responderTorneo(opcion)}
                      disabled={Boolean(respuestaElegida)}
                    >
                      {opcion}
                    </button>
                  );
                })}
              </div>

              {resultado && <p className="resultado">{resultado}</p>}

              {respuestaElegida && (
                <button className="comprar-btn" onClick={siguienteRondaTorneo}>
                  {torneoRonda >= 3 ? "Cerrar torneo" : "Siguiente ronda"}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {pantalla === "chat" && (
        <div className="screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Pregúntale a la IA</h1>
          </div>

          <div className="chat-panel">
            {chatIA.slice(-8).map((mensaje, index) => (
              <div className={`chat-message ${mensaje.rol}`} key={`${mensaje.rol}-${index}-${mensaje.texto}`}>
                <strong>{mensaje.rol === "ia" ? "IA TKNOW" : jugador}</strong>
                <span>{mensaje.texto}</span>
              </div>
            ))}
          </div>

          <div className="chat-input">
            <input
              value={consultaIA}
              onChange={(event) => setConsultaIA(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") responderPreguntaLibre();
              }}
              placeholder="Pregunta: racha, XP, torneo, calendario..."
              aria-label="Pregunta para la IA"
            />
            <button className="comprar-btn" onClick={responderPreguntaLibre}>
              Preguntar
            </button>
          </div>

          <button className="secondary-btn" onClick={generarRetoIA}>
            Pedirle un reto a la IA
          </button>
        </div>
      )}

      {pantalla === "estadisticas" && (
        <div className="screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Estadísticas</h1>
          </div>

          <div className="db-card">
            <strong>Base local activa</strong>
            <span>{tipoPerfil} · {perfilId}</span>
            <small>{firebaseEstado}</small>
            <small>Entradas al juego: {entradasJuego} · Sesiones: {sesionesTotales}</small>
          </div>

          <div className="radar-card">
            <svg viewBox="0 0 100 100" role="img" aria-label="Diagrama telaraña de progreso">
              <polygon className="radar-grid" points="50,8 90,38 75,88 25,88 10,38" />
              <polygon className="radar-grid inner" points="50,25 74,43 65,73 35,73 26,43" />
              <polygon className="radar-fill" points={radarPoints} />
              {radarStats.map((stat, index) => {
                const angle = -Math.PI / 2 + (index * Math.PI * 2) / radarStats.length;
                return (
                  <text
                    key={stat.label}
                    x={50 + Math.cos(angle) * 47}
                    y={52 + Math.sin(angle) * 47}
                    textAnchor="middle"
                  >
                    {stat.label}
                  </text>
                );
              })}
            </svg>
            <div className="radar-legend">
              {radarStats.map((stat) => (
                <span key={stat.label}>{stat.label}: {stat.value}%</span>
              ))}
            </div>
          </div>

          <div className="stats-table">
            <div><span>Mejor racha</span><strong>{mejorRacha}</strong></div>
            <div><span>Racha actual</span><strong>{racha}</strong></div>
            <div><span>Precisión</span><strong>{precision}%</strong></div>
            <div><span>Respuestas</span><strong>{totalCorrectas}/{totalRespuestas}</strong></div>
          </div>

          <div className="topic-table">
            <h2>Desempeño por tema</h2>
            {Object.entries(rendimiento).length === 0 && <p>Aún no hay datos. Juega niveles o retos IA para llenar la tabla.</p>}
            {Object.entries(rendimiento).map(([tema, datos]) => (
              <div className="topic-row" key={tema}>
                <span>{tema}</span>
                <strong>{datos.correctas}/{datos.total}</strong>
                <small>{Math.round((datos.correctas / datos.total) * 100)}%</small>
              </div>
            ))}
          </div>
        </div>
      )}

      {pantalla === "calendario" && (
        <div className="screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Calendario</h1>
          </div>

          <div className="clock-card">
            <span>Tiempo real</span>
            <strong>{ahora.toLocaleTimeString("es-CO")}</strong>
            <small>{ahora.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}</small>
          </div>

          <div className="event-list">
            {eventosBase.map((evento) => (
              <button
                className="event-card"
                key={evento.titulo}
                onClick={() => setNotificaciones((actual) => [`Recordatorio activado: ${evento.titulo} a las ${evento.hora}.`, ...actual])}
              >
                <span>{evento.hora}</span>
                <strong>{evento.titulo}</strong>
                <small>{evento.tipo} · Premio {evento.premio}</small>
              </button>
            ))}
          </div>

          <div className="notification-list">
            <h2>Notificaciones</h2>
            {notificaciones.slice(0, 5).map((notificacion, index) => (
              <p key={`${notificacion}-${index}`}>🔔 {notificacion}</p>
            ))}
          </div>
        </div>
      )}

      {pantalla === "mascota" && (
        <div className="screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Mascota</h1>
          </div>

          <div className="pet-home">
            <div className="pet-avatar">🐾</div>
            <h2>{mascota.nombre}</h2>
            <p>Tu compañero aprende contigo y reacciona a tu racha.</p>
          </div>

          <div className="pet-stats">
            <div>
              <span>Energía</span>
              <strong>{mascota.energia}%</strong>
            </div>
            <div>
              <span>Felicidad</span>
              <strong>{mascota.felicidad}%</strong>
            </div>
            <div>
              <span>Racha</span>
              <strong>{racha}</strong>
            </div>
          </div>

          <button className="comprar-btn" onClick={alimentarMascota}>
            Alimentar por 15 monedas
          </button>
          <button className="secondary-btn" onClick={generarRetoIA}>
            Entrenar con Tiko
          </button>

          {resultado && <p className="mensaje">{resultado}</p>}
        </div>
      )}

      {pantalla === "logros" && (
        <div className="screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Logros</h1>
          </div>

          <div className="achievement-list">
            {misiones.map((mision) => (
              <div className={`achievement ${mision.activo ? "active" : ""}`} key={mision.nombre}>
                <strong>{mision.activo ? "✅" : "🔒"} {mision.nombre}</strong>
                <span>{mision.detalle}</span>
              </div>
            ))}
          </div>

          <button className="volver-btn" onClick={() => cambiarPantalla("menu")}>
            Volver
          </button>
        </div>
      )}

      {pantalla === "ajustes" && (
        <div className="screen">
          <div className="screen-header">
            <button className="icon-btn" onClick={() => cambiarPantalla("menu")}>
              ←
            </button>
            <h1>Ajustes</h1>
          </div>

          <div className="settings-list">
            <button
              className="setting-row"
              onClick={() => {
                setSonidoActivo((actual) => !actual);
                setResultado("Preferencia de sonido actualizada");
              }}
            >
              <span>🔊 Sonido</span>
              <strong>{sonidoActivo ? "Activado" : "Apagado"}</strong>
            </button>

            <div className="setting-row appearance-setting">
              <span>🎨 Color de la interfaz</span>
              <div className="color-dots settings-dots">
                {temasApariencia.map((tema) => (
                  <button
                    key={tema.id}
                    className={`color-dot ${tema.id === apariencia.tema ? "active" : ""}`}
                    style={{ background: tema.color }}
                    onClick={() => setApariencia((actual) => ({ ...actual, tema: tema.id }))}
                    aria-label={`Usar color ${tema.nombre}`}
                  />
                ))}
              </div>
            </div>

            <label className="setting-row appearance-setting font-setting">
              <span>🔠 Tamaño de letra</span>
              <strong>{apariencia.tamanoLetra}%</strong>
              <input
                type="range"
                min="90"
                max="118"
                step="2"
                value={apariencia.tamanoLetra}
                onChange={(event) => setApariencia((actual) => ({ ...actual, tamanoLetra: Number(event.target.value) }))}
              />
            </label>

            <button
              className="setting-row"
              onClick={() => {
                setApariencia(aparienciaInicial);
                setResultado("Apariencia restaurada");
              }}
            >
              <span>✨ Apariencia original</span>
              <strong>Google</strong>
            </button>

            <button className="setting-row" onClick={reiniciarProgreso}>
              <span>🔄 Reiniciar progreso</span>
              <strong>Reset</strong>
            </button>

            <div className="setting-row status-row">
              <span>🔥 Firebase</span>
              <strong>{firebaseEstado}</strong>
            </div>

            <button
              className="setting-row"
              onClick={() => {
                logoutFirebaseUser().catch(() => {});
                cambiarPantalla("inicio");
              }}
            >
              <span>🚪 Cerrar sesión</span>
              <strong>Salir</strong>
            </button>
          </div>

          {resultado && <p className="mensaje">{resultado}</p>}
        </div>
      )}
    </div>
  );
}

export default App;
