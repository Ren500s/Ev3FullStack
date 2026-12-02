// Datos públicos originales; independientes de productosAdmin.
// Las variantes con nombres distintos conservan sus precios e imágenes.
export const publicProducts = [
  {
    "id": "catan",
    "nombre": "Catan",
    "descripcion": "Juego de estrategia donde los jugadores compiten por colonizar la isla de Catan. Ideal para compartir con amigos o familia.",
    "precio": 29990,
    "imagen": "/img/catan.jpg",
    "destacado": true
  },
  {
    "id": "carcassonne",
    "nombre": "Carcassonne",
    "descripcion": "Construye un paisaje medieval colocando fichas de ciudades, caminos y campos. Un juego de estrategia para compartir.",
    "precio": 24990,
    "imagen": "/img/carcassonne.jpg",
    "destacado": true
  },
  {
    "id": "ps5",
    "nombre": "PlayStation 5",
    "descripcion": "Disfruta tus juegos favoritos con gráficos envolventes y tiempos de carga rápidos. Incluye un control DualSense.",
    "precio": 549990,
    "imagen": "/img/playstation5.jpg",
    "destacado": true
  },
  {
    "id": "silla",
    "nombre": "Silla Gamer Secretlab Titan",
    "descripcion": "Completa tu espacio gamer con una silla de respaldo reclinable y apoyabrazos ajustables para mayor comodidad.",
    "precio": 349990,
    "imagen": "/img/silla-gamer.jpg",
    "destacado": true
  },
  {
    "id": "mouse",
    "nombre": "Mouse Gamer Logitech G502 HERO",
    "descripcion": "Mejora el control en tus partidas con un mouse de alta precisión y botones personalizables.",
    "precio": 49990,
    "imagen": "/img/mouse-logitech.jpg",
    "destacado": true
  },
  {
    "id": "audifonos",
    "nombre": "Auriculares Gamer HyperX Cloud II",
    "descripcion": "Disfruta tus partidas con almohadillas cómodas y un micrófono desmontable para comunicarte con tu equipo.",
    "precio": 79990,
    "imagen": "/img/audifonos-hyperx.jpg",
    "destacado": true
  },
  {
    "nombre": "Consola PlayStation 5 1TB",
    "categoria": "Consolas",
    "descripcion": "Consola de última generación con juegos en 4K.",
    "precio": 549990,
    "icono": "🎮",
    "imagen": "/img/ps5.jpeg",
    "id": "ps5-1tb",
    "catalogo": true
  },
  {
    "nombre": "Control Inalámbrico Pro",
    "categoria": "Accesorios",
    "descripcion": "Control ergonómico con vibración y batería de larga duración.",
    "precio": 64990,
    "icono": "🕹️",
    "imagen": "/img/control.jpeg",
    "id": "control-pro",
    "catalogo": true
  },
  {
    "nombre": "Teclado Mecánico RGB",
    "categoria": "Accesorios",
    "descripcion": "Switches mecánicos e iluminación RGB personalizable.",
    "precio": 59990,
    "icono": "⌨️",
    "imagen": "/img/teclado.jpg",
    "id": "teclado-rgb",
    "catalogo": true
  },
  {
    "nombre": "Mouse Gamer 16000 DPI",
    "categoria": "Accesorios",
    "descripcion": "Sensor de alta precisión y 7 botones programables.",
    "precio": 29990,
    "icono": "🖱️",
    "imagen": "/img/mouse.jpeg",
    "id": "mouse-16000",
    "catalogo": true
  },
  {
    "nombre": "Audífonos Gamer 7.1",
    "categoria": "Accesorios",
    "descripcion": "Sonido envolvente con micrófono con cancelación de ruido.",
    "precio": 49990,
    "icono": "🎧",
    "imagen": "/img/audifonos.jpeg",
    "id": "audifonos-71",
    "catalogo": true
  },
  {
    "nombre": "Monitor Gamer 27\" 144Hz",
    "categoria": "Computadores",
    "descripcion": "Pantalla QHD con 1 ms de respuesta y 144Hz.",
    "precio": 219990,
    "icono": "🖥️",
    "imagen": "/img/monitor.jpeg",
    "id": "monitor-27",
    "catalogo": true
  },
  {
    "nombre": "PC Gamer Ryzen 7 + RTX",
    "categoria": "Computadores",
    "descripcion": "Computador armado listo para jugar en alto rendimiento.",
    "precio": 1299990,
    "icono": "💻",
    "imagen": "/img/pc-gamer.jpg",
    "id": "pc-ryzen",
    "catalogo": true
  },
  {
    "nombre": "Silla Gamer Ergonómica",
    "categoria": "Sillas Gamer",
    "descripcion": "Respaldo reclinable, soporte lumbar y apoyabrazos 4D.",
    "precio": 189990,
    "icono": "💺",
    "imagen": "/img/silla.jpeg",
    "id": "silla-ergonomica",
    "catalogo": true
  },
  {
    "nombre": "Mousepad XL Gamer",
    "categoria": "Accesorios",
    "descripcion": "Superficie extendida con base antideslizante y bordes cosidos.",
    "precio": 14990,
    "icono": "🟩",
    "imagen": "/img/mousepad.jpeg",
    "id": "mousepad-xl",
    "catalogo": true
  }
];
export const featuredProducts = publicProducts.filter(product => product.destacado);
export const catalogProducts = publicProducts.filter(product => product.catalogo);
