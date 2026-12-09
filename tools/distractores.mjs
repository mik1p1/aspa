// Las opciones falsas eran demasiado cortas frente a la correcta: se acertaba
// por longitud. Aquí se reescriben para que sean verosímiles y midan parecido.
// La opción correcta no se toca: el script aborta si no coincide.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');

const NUEVAS = {
  't3-a03': [
    'Amazon EC2, que alquila máquinas virtuales.',
    'Gmail, que ofrece el correo ya montado y listo.',
    'Google Docs, que es una aplicación lista para usar.',
    'Heroku, que solo despliega el código del cliente.'
  ],
  't3-s15': [
    'Service Level Agreement, el acuerdo de nivel de servicio con el proveedor.',
    'Secure Login Access, el sistema de acceso seguro a la cuenta del cliente.',
    'Server Local Area, la red local en la que están conectados los servidores.',
    'System Load Average, la carga media de trabajo que soporta el sistema.'
  ],
  't2-a14': [
    'Una técnica que trabaja con valores intermedios entre verdadero y falso para manejar información imprecisa.',
    'Un error de programación que hace que el sistema devuelva un resultado distinto cada vez que se ejecuta.',
    'Una forma de cifrar contraseñas que mezcla las letras para que no se puedan leer si alguien las roba.',
    'Un tipo de pantalla que desenfoca la imagen para proteger los datos personales que aparecen en ella.'
  ],
  't3-a05': [
    'Un modelo en el que se suben funciones y el proveedor las ejecuta solo cuando hacen falta, sin gestionar servidores.',
    'Una nube sin ningún servidor físico, en la que todo el cálculo se hace en el navegador del propio usuario.',
    'Trabajar sin conexión a internet y subir los cambios al servidor cuando se recupera la red de la empresa.',
    'Un ordenador sin disco duro que arranca el sistema operativo desde la red local cada vez que se enciende.'
  ],
  't2-a13': [
    'La rama de la inteligencia artificial que permite a las máquinas entender y generar lenguaje humano.',
    'Un lenguaje de programación pensado para escribir código con palabras corrientes en vez de símbolos.',
    'La traducción manual de textos técnicos antes de guardarlos en la base de datos de la empresa.',
    'Un tipo de sensor que convierte el sonido de una sala en una señal digital que se puede analizar.'
  ],
  't3-a11': [
    'CAPEX es inversión en activos, como comprar servidores; OPEX es gasto operativo recurrente, como pagar la nube por uso.',
    'CAPEX es el gasto en personal fijo de la empresa; OPEX, el que se dedica a publicidad y a marketing.',
    'CAPEX es el presupuesto del primer año de un proyecto; OPEX, el de todos los años siguientes.',
    'CAPEX y OPEX son dos modelos de cifrado de datos que usan los proveedores de nube con sus clientes.'
  ],
  't2-a08': [
    'Una biblioteca de código abierto de Google para crear modelos de aprendizaje automático.',
    'Una base de datos NoSQL de Google pensada para guardar grandes volúmenes de datos.',
    'Un sistema operativo de código abierto para programar robots industriales.',
    'Un estándar de red 5G que reparte el ancho de banda entre los dispositivos.'
  ],
  't3-s32': [
    'Una capa de seguridad suplementaria que ayuda a prevenir o reducir algunos tipos de ataques.',
    'Un contrato de nivel de servicio que fija la disponibilidad mínima que garantiza el proveedor.',
    'Un tipo de nube pública en la que los recursos se reservan y se pagan por adelantado.',
    'Un centro de datos de respaldo cuya ubicación exacta el proveedor no hace pública.'
  ],
  't3-s27': [
    'Maximizar la eficiencia energética, promover el reciclaje y minimizar el uso de materiales peligrosos.',
    'Aumentar el número de centros de datos para repartir mejor la carga de trabajo entre países.',
    'Sustituir todo el cableado de cobre por fibra óptica para abaratar el precio del servicio.',
    'Usar solo energía nuclear en los centros de datos para reducir la factura de la luz.'
  ],
  't2-a12': [
    'La capacidad de un sistema para interpretar imágenes o vídeo, por ejemplo para detectar piezas defectuosas.',
    'Unas gafas de realidad virtual que superponen información sobre lo que está viendo el operario.',
    'Una pantalla de alta resolución capaz de mostrar imágenes médicas con todo lujo de detalle.',
    'Una cámara de vigilancia que vigila la planta en directo pero sin llegar a grabar las imágenes.'
  ],
  't1-a01': [
    'La transformación digital cambia el modelo de negocio y la cultura de la empresa; la digitalización convierte procesos o información a formato digital.',
    'La digitalización cambia el modelo de negocio y la cultura de la empresa; la transformación digital solo pasa documentos a formato digital.',
    'La transformación digital afecta solo al departamento de informática, mientras que la digitalización afecta a toda la empresa.',
    'Son sinónimos: las dos describen el paso de los procesos de papel al ordenador dentro de una empresa.'
  ],
  't3-s34': [
    'Tres: dispositivos con sensores, perímetro y nube o centro de datos.',
    'Dos: los dispositivos que generan los datos y la nube que los procesa.',
    'Una sola: toda la gestión se hace directamente en la nube del proveedor.',
    'Cinco: una capa por cada nivel de seguridad que atraviesan los datos.'
  ],
  't1-a14': [
    'Seguridad: proteger dispositivos, datos personales y bienestar.',
    'Programación: desarrollar robots industriales y sus sistemas de control.',
    'Microelectrónica: diseñar los microchips de los equipos informáticos.',
    'Pilotaje: manejar drones en tareas de inspección y vigilancia.'
  ],
  't3-a09': [
    'Un programa malicioso que cifra los datos y pide un rescate para recuperarlos.',
    'Un antivirus gratuito que analiza los archivos antes de que se abran.',
    'Una copia de seguridad automática que se guarda cifrada en la nube.',
    'Un tipo de nube híbrida que reparte los datos entre dos proveedores.'
  ],
  't2-a03': [
    'La conexión a internet de objetos físicos con sensores para que envíen y reciban datos.',
    'Una red social donde se compran y se venden objetos de segunda mano entre particulares.',
    'Un buscador de internet especializado en catálogos de productos industriales.',
    'Un tipo de cable de red capaz de conectar varios dispositivos a la vez.'
  ],
  't3-s31': [
    'Cualquier acción que vulnera las plataformas que ofrecen almacenamiento, informática o alojamiento en la nube.',
    'Una actualización automática que el proveedor aplica sin avisar y que deja el servicio parado un rato.',
    'Un corte de luz en el centro de datos que deja sin servicio a todos los clientes de esa zona.',
    'Una copia de seguridad programada que ocupa tanto ancho de banda que ralentiza toda la red.'
  ],
  't3-s01': [
    'Un servicio que ofrece almacenamiento masivo, aplicaciones y mantenimiento de equipos fuera de la empresa o ubicación del usuario.',
    'Un disco duro externo de gran capacidad que se conecta al ordenador y guarda una copia de todos los archivos.',
    'Una red local sin acceso a internet que comunica entre sí los equipos de una misma oficina.',
    'Un programa que se instala en cada equipo de la empresa para sincronizar las carpetas compartidas.'
  ],
  't1-a13': [
    'Un sistema que integra elementos físicos con capacidad de cálculo, sensores y comunicación.',
    'Un programa que solo existe en internet y no necesita ningún equipo instalado en la fábrica.',
    'Un robot industrial que trabaja aislado, sin ninguna conexión con el resto de la planta.',
    'Una red social interna que usan las empresas industriales para coordinar a sus equipos.'
  ],
  't1-a11': [
    'Conocer el recorrido completo de un producto, desde las materias primas hasta el cliente.',
    'Reducir el número de trabajadores necesarios en cada turno de la línea de producción.',
    'Eliminar el control de calidad porque las máquinas ya no cometen errores de fabricación.',
    'Fabricar sin consumir energía gracias a los sensores instalados en cada una de las máquinas.'
  ],
  't1-a05': [
    'Un equipo industrial que controla máquinas y procesos según un programa.',
    'Un robot con forma humana que sustituye al operario en la cadena.',
    'Un programa de ofimática para llevar el inventario de la planta.',
    'Una red interna que comunica las oficinas de la empresa con el taller.'
  ],
  't3-a01': [
    'Una nube compartida por varias organizaciones con necesidades comunes, como los hospitales de una región.',
    'Una nube gratuita que cualquier persona puede usar a cambio de ceder sus datos al proveedor.',
    'Una nube que solo funciona dentro de la red local de la empresa, sin salir nunca a internet.',
    'Una nube gestionada por los propios usuarios, que ceden parte del disco de sus ordenadores.'
  ],
  't1-a09': [
    'La desigualdad entre quienes tienen acceso y habilidades para usar la tecnología y quienes no.',
    'Un fallo de seguridad que permite entrar en la red de una empresa sin tener autorización.',
    'La distancia física que separa dos servidores y que provoca retrasos en la conexión.',
    'El tiempo que tarda una página web en cargarse cuando hay muchos usuarios conectados.'
  ],
  't3-a10': [
    'Verificar la identidad con dos o más pruebas distintas, como la contraseña y un código en el móvil.',
    'Usar la misma contraseña en varios servicios para no tener que recordar muchas distintas.',
    'Cambiar la contraseña todos los días siguiendo un patrón que solo conoce el usuario.',
    'Entrar sin contraseña desde cualquier lugar siempre que el dispositivo sea de la empresa.'
  ],
  't2-a02': [
    'La combinación de mundo real y virtual en la que los objetos digitales interactúan con el entorno físico.',
    'Un entorno totalmente digital en el que no aparece ningún elemento del mundo real.',
    'Una pantalla dividida en dos mitades que muestra a la vez la cámara y un vídeo.',
    'La mezcla del audio y el vídeo de varios participantes en una misma videollamada.'
  ],
  't3-s30': [
    'Energías renovables, baterías para almacenar la energía e IA para supervisar el consumo.',
    'Generadores de gasóleo permanentes que garantizan el suministro del centro de datos.',
    'Apagar los servidores durante el día y encenderlos solo durante la noche.',
    'Aumentar la refrigeración al máximo para alargar la vida útil de los equipos.'
  ],
  't2-a09': [
    'Un programa guardado en una blockchain que se ejecuta solo cuando se cumplen unas condiciones.',
    'Un contrato firmado con un bolígrafo digital sobre la pantalla de una tableta.',
    'Un contrato de trabajo específico para programadores que trabajan en remoto.',
    'Un documento PDF con firma electrónica reconocida que se guarda en la nube.'
  ],
  't1-a10': [
    'Una ciudad que usa sensores, datos y conectividad para gestionar mejor sus servicios.',
    'Una ciudad sin coches en la que solo se puede circular a pie o en bicicleta.',
    'Una ciudad con muchos centros comerciales y zonas de ocio para los turistas.',
    'Una ciudad virtual dentro de un videojuego en la que los jugadores construyen.'
  ],
  't1-c14': [
    'Almacenar los formularios de los clientes en una estantería.',
    'Disponibilidad del servicio las 24 horas del día.',
    'Mejora de la competitividad frente a otras empresas.',
    'Aumento de la productividad de la plantilla.'
  ],
  't1-a12': [
    'Usar datos de sensores para anticipar cuándo fallará una máquina y repararla antes.',
    'Reparar la máquina después de que se rompa, cuando ya ha parado la producción.',
    'Cambiar todas las piezas cada día aunque estén en perfecto estado de uso.',
    'No revisar nunca las máquinas y confiar en la garantía del fabricante.'
  ],
  't3-s19': [
    'El control del tráfico en las smart cities con sensores en tiempo real.',
    'Un sensor de temperatura doméstico que envía la lectura al móvil.',
    'Un centro de datos submarino que aprovecha el agua para refrigerarse.',
    'Un programa de contabilidad instalado en el ordenador de la oficina.'
  ],
  't3-a16': [
    'Tener 3 copias de los datos, en 2 soportes distintos y 1 fuera de la empresa, por ejemplo en la nube.',
    'Hacer 3 copias de seguridad cada día, durante 2 días de la semana, y conservarlas 1 mes.',
    'Guardar 3 archivos de cada carpeta, borrar los 2 más antiguos y conservar solo 1.',
    'Usar 3 contraseñas distintas, 2 correos de recuperación y 1 móvil de confianza.'
  ],
  't1-vf-elche-sentido': [
    'La Dama de Elche parece una divinidad con sentido funerario; quizá era parte de una estatua de cuerpo entero.',
    'La Dama de Elche es el retrato de una reina romana que gobernó la zona de Alicante.',
    'La agricultura aparece en el Paleolítico, cuando los grupos todavía eran nómadas.'
  ],
  't2-vf-visibles': [
    'Los megalitos se hacían para verse: en fronteras, rutas de trashumancia, cimas o junto a ríos.',
    'Los megalitos se escondían en lugares ocultos para que nadie profanara las tumbas.',
    'La Cueva de Menga es una pintura paleolítica descubierta en la provincia de Málaga.'
  ]
,
  't1-vf-lev-mono': [
    'La pintura levantina es monocroma (rojo o negro) y las figuras son esquemáticas.',
    'La pintura levantina es policroma y muy realista, con figuras de gran tamaño.',
    'En el Paleolítico ya había agricultura y pueblos estables junto a los ríos.'
  ],
  't1-vf-venus-sentido': [
    'Las Venus se interpretan como ídolos de la fecundidad o de la Gran Madre.',
    'Las Venus eran retratos de reinas paleolíticas hechos por encargo.',
    'Las Venus se fundían en bronce en talleres del norte de Europa.'
  ],
  't1-vf-baza-urna': [
    'La Dama de Baza se encontró dentro de una tumba y servía de urna para cenizas.',
    'La Dama de Baza decoraba la entrada de un templo íbero dedicado a la diosa.',
    'El arte parietal son las pequeñas figuras talladas que se podían transportar.'
  ],
  't1-vf-millares-metales': [
    'La cultura de Los Millares es de la Edad de los Metales y tiene construcciones fortificadas.',
    'Los Millares es un poblado paleolítico de cazadores nómadas, sin murallas ni metalurgia.',
    'En la pintura franco-cantábrica abundan las escenas con muchas personas cazando.'
  ],
  't2-vf-fenomeno': [
    'El megalitismo es un fenómeno constructivo: construir con grandes piedras. No es una moda.',
    'El megalitismo fue una moda pasajera que duró un solo siglo y luego desapareció.',
    'En Europa el megalitismo empieza en la Edad del Hierro, ya con herramientas de metal.'
  ],
  't2-vf-artajona': [
    'Algunos sepulcros tenían ventanas para seguir metiendo ajuares (Artajona, Navarra).',
    'Los sepulcros se cerraban para siempre justo después del primer entierro.',
    'La Cueva de Menga es una pintura paleolítica descubierta cerca de Antequera.'
  ],
  't2-vf-galicia': [
    'En la Península, las fechas más antiguas están en Galicia y en la fachada atlántica.',
    'En la Península, los megalitos más antiguos están en las Islas Baleares.',
    'La palabra megalito significa «piedra de los muertos» en griego antiguo.'
  ],
  't2-vf-territorio': [
    'Se interpretan como símbolo de unión del grupo y de posesión del territorio.',
    'Los megalitos demostraban el poder personal de un rey o de un jefe.',
    'Se dejaron de construir porque en Europa se acabó la piedra adecuada.'
  ],
  't2-vf-henge': [
    'Un henge es un gran recinto ritual marcado por un círculo de menhires.',
    'Un henge es una tumba con corredor cubierta por un túmulo de tierra.',
    'La palabra megalito significa «piedra de los muertos» en griego antiguo.'
  ],
  't1-c06': [
    'El despliegue de equipos inteligentes y máquinas que permiten la manipulación externa.',
    'El aislamiento total de ambos entornos dentro de la planta de fabricación.',
    'La reducción de la eficiencia en los procesos industriales de la empresa.',
    'La ausencia de trazabilidad en la fabricación de los productos finales.'
  ],
  't1-c09': [
    'Robots industriales colaborativos de la planta.',
    'Sistemas de control de edificios inteligentes.',
    'Vehículos autónomos de transporte interno.',
    'Todas las respuestas son incorrectas.'
  ],
  't1-c11': [
    'De la interconexión de los sistemas ciberfísicos.',
    'Del mecanizado y la producción en serie.',
    'De la informatización de los datos de gestión.',
    'Del uso de las energías renovables en la industria.'
  ],
  't1-a02': [
    'La electrónica, la informática y la automatización de la producción.',
    'La máquina de vapor, el carbón y los primeros telares mecánicos.',
    'La electricidad, el petróleo y la cadena de montaje en serie.',
    'Los sistemas ciberfísicos, la nube y el internet de las cosas.'
  ],
  't1-a04': [
    'Un sistema SCADA que supervisa una planta industrial.',
    'Un programa de contabilidad para la gestión financiera.',
    'Un servidor de correo electrónico corporativo.',
    'Un CRM que gestiona la cartera de clientes.'
  ],
  't1-a08': [
    'Una innovación que cambia por completo un mercado y desplaza a las tecnologías existentes.',
    'Una pequeña mejora de un producto que ya existe en el mercado desde hace años.',
    'Una tecnología que ha dejado de funcionar y que ya nadie fabrica ni repara.',
    'Una tecnología prohibida por ley en algunos países por motivos de seguridad.'
  ],
  't1-a15': [
    'Crea piezas añadiendo material capa a capa a partir de un modelo digital.',
    'Crea piezas quitando material de un bloque macizo con una fresadora.',
    'Imprime en papel los planos de las piezas antes de fabricarlas.',
    'Une entre sí piezas ya fabricadas mediante soldadura por arco.'
  ],
  't2-c08': [
    'En diversos sectores como educación, ocio y manufactura.',
    'Solo en la industria automovilística y en la aeronáutica.',
    'Únicamente en la educación reglada y en la formación.',
    'Exclusivamente en el ámbito de la robótica industrial.'
  ],
  't2-c09': [
    'Un mundo de realidad virtual accesible con gafas de realidad aumentada.',
    'Un sistema de respuesta táctil que simula el tacto de los objetos.',
    'Un tipo de robot colaborativo que monta parachoques en la fábrica.',
    'Una tecnología que replica imágenes en el aire mediante rayos láser.'
  ],
  't2-c10': [
    'El machine learning necesita datos previamente estructurados, mientras que el deep learning puede procesar grandes volúmenes de datos sin estructurar.',
    'Machine learning y deep learning son términos intercambiables: los dos se refieren exactamente a la misma tecnología.',
    'El machine learning utiliza hologramas para mostrar los resultados, mientras que el deep learning utiliza tecnología háptica.',
    'El machine learning se emplea solo en la industria automovilística y el deep learning solo en el sector de la educación.'
  ],
  't2-c11': [
    'Simular respuestas táctiles mediante dispositivos electrónicos.',
    'Generar imágenes ópticas en el aire con proyectores láser.',
    'Programar robots para que eviten accidentes en la planta.',
    'Reducir los costes de fabricación en la industria pesada.'
  ],
  't2-a01': [
    'La virtual sumerge en un entorno totalmente digital; la aumentada superpone elementos digitales sobre el mundo real.',
    'La aumentada sumerge en un entorno totalmente digital; la virtual superpone elementos sobre el mundo real.',
    'Son exactamente lo mismo: dos nombres distintos para la misma tecnología de inmersión.',
    'La realidad aumentada solo funciona sin conexión a internet y la virtual necesita red.'
  ],
  't2-a04': [
    'Ejecuta una acción física a partir de una orden, como abrir una válvula.',
    'Mide una magnitud física, como la temperatura o la humedad del aire.',
    'Almacena en la nube los datos que recogen los sensores del sistema.',
    'Muestra los datos recogidos en una pantalla para que los vea el operario.'
  ],
  't2-a05': [
    'Características como volumen, velocidad, variedad, veracidad y valor.',
    'Las versiones de los programas de análisis de datos más usados.',
    'Los virus informáticos que afectan a las bases de datos de gran tamaño.',
    'Las vías de conexión a internet que usan los centros de datos.'
  ],
  't2-a06': [
    'Entrenar un modelo con datos etiquetados, de los que ya se conoce la respuesta correcta.',
    'Agrupar datos sin etiquetar buscando parecidos entre ellos, sin saber la respuesta.',
    'Entrenar un modelo sin utilizar ningún dato, solo con reglas escritas a mano.',
    'Un profesor que vigila lo que hace el ordenador mientras aprende por su cuenta.'
  ],
  't2-a10': [
    'Un robot diseñado para trabajar de forma segura junto a las personas.',
    'Un robot industrial que trabaja aislado dentro de una jaula de seguridad.',
    'Un programa de chat automático que atiende a los clientes de la web.',
    'Un coche autónomo que se desplaza por la fábrica sin conductor.'
  ],
  't2-a11': [
    'El tiempo que tarda un dato en ir de un punto a otro.',
    'La cantidad de datos que caben en un disco duro.',
    'El número de usuarios conectados a la vez a la red.',
    'La potencia con la que emite la antena de la red.'
  ],
  't2-a16': [
    'Para simular y probar cambios en la línea de producción sin parar la real.',
    'Para duplicar el número de trabajadores de cada turno de la fábrica.',
    'Para fabricar dos productos idénticos a la vez en la misma línea.',
    'Para hacer copias de seguridad del correo y de los planos de la planta.'
  ],
  't3-c05': [
    'Dispone de una plataforma analítica ubicada en la misma red local.',
    'Utiliza conexiones 4G para enviar los datos al proveedor.',
    'Envía todos los datos en bruto a la nube y espera su respuesta.',
    'Reduce el volumen de datos que generan los sensores del sistema.'
  ],
  't3-s10': [
    'Se comparten entre varios inquilinos de la red y los administra el proveedor.',
    'Están dedicados en exclusiva a una sola organización que los contrata.',
    'Se instalan siempre en las propias instalaciones de la empresa cliente.',
    'No requieren conexión a internet porque funcionan en la red local.'
  ],
  't3-s11': [
    'El aumento exponencial de costes para un uso a gran escala.',
    'Requiere una gran inversión inicial en infraestructura.',
    'No es escalable cuando crece el número de usuarios.',
    'El cliente tiene que mantener él mismo los servidores.'
  ],
  't3-s16': [
    'La disipación del calor y el ahorro en refrigeración.',
    'Un mantenimiento del software mucho más sencillo.',
    'Una conectividad más barata que en tierra firme.',
    'Que no necesitan ningún tipo de energía eléctrica.'
  ],
  't3-s17': [
    'El trabajo remoto o fuera del horario tradicional, con empleados en cualquier parte del mundo.',
    'Que solo se pueda trabajar desde la oficina y dentro del horario establecido.',
    'Que cada empleado necesite tener su propio servidor instalado en su casa.',
    'Que desaparezca por completo la necesidad de tener conexión a internet.'
  ],
  't3-s18': [
    'En procesar los datos en nodos previos a la nube, dentro de la misma red donde se originan.',
    'En procesar todos los datos directamente en la nube central del proveedor.',
    'En procesar los datos dentro del microchip de cada uno de los sensores.',
    'En guardar los datos en discos externos conectados a cada equipo.'
  ],
  't3-s21': [
    'Sí, pueden funcionar de forma simultánea.',
    'No, son incompatibles entre sí y hay que elegir.',
    'Solo la edge y la fog pueden combinarse.',
    'Solo si no se usa la nube del proveedor.'
  ],
  't3-s29': [
    'Porque al delegar la gestión de la infraestructura el consumo energético se reduce mucho.',
    'Porque obliga a comprar más servidores propios para cada nuevo proyecto.',
    'Porque elimina por completo la necesidad de consumir electricidad.',
    'Porque los servidores del proveedor se fabrican con materiales reciclados.'
  ],
  't3-s33': [
    'En centros de datos formados por miles de equipos.',
    'En satélites que orbitan alrededor de la Tierra.',
    'En el disco duro del ordenador de cada usuario.',
    'En la memoria interna del móvil de cada cliente.'
  ],
  't3-a02': [
    'Aumentar o reducir recursos automáticamente según la demanda.',
    'La capacidad de los cables de red de estirarse sin romperse.',
    'La posibilidad de cambiar de proveedor de nube cada mes.',
    'Mantener siempre los mismos recursos contratados al proveedor.'
  ],
  't3-a06': [
    'Crear varias máquinas virtuales sobre un mismo equipo físico mediante un hipervisor.',
    'Ver la nube con unas gafas de realidad virtual desde cualquier navegador.',
    'Convertir todos los documentos en papel de la empresa a archivos PDF.',
    'Conectar varios monitores a un mismo ordenador para ampliar la pantalla.'
  ],
  't3-a07': [
    'El proveedor protege la infraestructura y el cliente es responsable de sus datos, accesos y configuración.',
    'El proveedor es responsable de absolutamente todo, incluidos los datos y los accesos del cliente.',
    'El cliente es responsable de todo, incluido el centro de datos físico del proveedor.',
    'Nadie es responsable de la seguridad: el riesgo lo asume el usuario final.'
  ],
  't3-a08': [
    'Saturar un servicio con muchísimas peticiones desde muchos equipos para dejarlo inaccesible.',
    'Robar una contraseña mirando por encima del hombro mientras el usuario la teclea.',
    'Enviar un correo falso para engañar al usuario y que entregue sus datos.',
    'Cifrar los datos de la empresa y pedir un rescate para devolverlos.'
  ],
  't3-a13': [
    'Usar servicios de varios proveedores de nube a la vez.',
    'Tener muchas carpetas distintas dentro de la misma nube.',
    'Usar solo nubes privadas dentro de la propia empresa.',
    'Duplicar todos los archivos de la nube en el móvil.'
  ]
};

let n = 0;
for (const f of ['recursos/tema1', 'recursos/tema2', 'digitalizacion/tema1', 'digitalizacion/tema2', 'digitalizacion/tema3']) {
  const ruta = join(RAIZ, 'public/data', f + '.json');
  const d = JSON.parse(readFileSync(ruta, 'utf8'));
  let tocado = false;
  for (const p of d.preguntas) {
    const nuevas = NUEVAS[p.id];
    if (!nuevas) continue;
    const c = p.correcta ?? 0;
    if (p.opciones[c] !== nuevas[c]) throw new Error(`${p.id}: la opción correcta no coincide`);
    if (p.opciones.length !== nuevas.length) throw new Error(`${p.id}: cambia el número de opciones`);
    p.opciones = nuevas;
    tocado = true;
    n++;
  }
  if (tocado) writeFileSync(ruta, JSON.stringify(d, null, 1) + String.fromCharCode(10));
}
console.log('preguntas reequilibradas:', n, 'de', Object.keys(NUEVAS).length);
