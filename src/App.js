import "./App.css";
import { useCallback, useEffect, useMemo, useState } from "react";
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
  },
];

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

const mezclar = (lista) =>
  [...lista]
    .map((valor) => ({ valor, orden: Math.random() }))
    .sort((a, b) => a.orden - b.orden)
    .map(({ valor }) => valor);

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
  const [secuenciaOrden, setSecuenciaOrden] = useState([]);
  const [cartasMemoria, setCartasMemoria] = useState([]);
  const [memoriaElegidas, setMemoriaElegidas] = useState([]);
  const [memoriaEncontradas, setMemoriaEncontradas] = useState([]);
  const [giroRuleta, setGiroRuleta] = useState(0);
  const [apariencia, setApariencia] = useState({
    ...aparienciaInicial,
    ...(guardado.apariencia ?? {}),
  });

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
    chatIA,
    entradasJuego,
    escudos,
    jugador,
    mascota,
    mejorRacha,
    monedas,
    nivelActual,
    nivelesCompletados,
    notificaciones,
    perfilId,
    pistas,
    racha,
    rendimiento,
    sesionesTotales,
    retoIA,
    sonidoActivo,
    tipoPerfil,
    torneoPuntajes,
    torneoRonda,
    vidas,
    xp,
    apariencia,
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

    setNivelActual(id);
    setResultado("");
    setRespuestaElegida("");
    setPantalla("nivel");
  };

  const responder = (opcion) => {
    if (respuestaElegida) return;

    sonido();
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

    if (opcion === nivel.correcta) {
      const yaCompletado = nivelesCompletados.includes(nivel.id);

      setRespuestaElegida(opcion);
      setResultado(`Correcto: ${nivel.dato}`);
      setMonedas((actual) => actual + (yaCompletado ? 5 : nivel.recompensa));
      setXp((actual) => Math.min(200, actual + (yaCompletado ? 5 : nivel.xp)));
      setRacha((actual) => actual + 1);
      setMascota((actual) => ({
        ...actual,
        energia: Math.min(100, actual.energia + 6),
        felicidad: Math.min(100, actual.felicidad + 5),
      }));
      registrarTema(true);
      setNivelesCompletados((actual) =>
        actual.includes(nivel.id) ? actual : [...actual, nivel.id]
      );
      return;
    }

    if (escudos > 0) {
      setEscudos((actual) => actual - 1);
      setRespuestaElegida(opcion);
      setResultado("Tu escudo bloqueó el error. Revisa la pista y vuelve a intentarlo.");
      return;
    }

    setRespuestaElegida(opcion);
    setResultado(`Casi. La respuesta correcta era ${nivel.correcta}.`);
    setRacha(0);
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
      return;
    }

    if (!esAdmin) setMonedas((actual) => actual - objeto.precio);

    if (objeto.id === "vidas") setVidas(5);
    if (objeto.id === "pista") setPistas((actual) => actual + 1);
    if (objeto.id === "escudo") setEscudos((actual) => actual + 1);
    if (objeto.id === "bonus") setXp((actual) => Math.min(200, actual + 20));

    setResultado(`${objeto.icono} ${objeto.nombre} comprado`);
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
            <span>{nivel.titulo}</span>
            <h2>{nivel.pregunta}</h2>
          </div>

          <div className="respuestas" aria-label="Opciones de respuesta">
            {nivel.opciones.map((opcion) => {
              const esCorrecta = opcion === nivel.correcta;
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
