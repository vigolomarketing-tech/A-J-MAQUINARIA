// Todo lo editable de la web está acá.
const CONFIG = {
  // Nombre del negocio
  nombre: "A&J Maquinaria",
  // PROVISORIO: número de contacto (54 + 9 + área + número, sin signos)
  whatsapp: "5491128074105",
  whatsappVisible: "11 2807-4105",
  zona: "Zona sur, Buenos Aires",

  // foto: se puede reemplazar por la foto real de la máquina
  catalogo: [
    { id: "laser", nombre: "Pantógrafos láser", uso: "Corte de chapa con precisión", cotizar: "material, espesor y medida de chapa" },
    { id: "plegadora", nombre: "Plegadoras CNC", uso: "Plegado repetible en serie", cotizar: "largo de plegado, espesor y material" },
    { id: "guillotina", nombre: "Guillotinas CNC", uso: "Corte recto de chapa", cotizar: "largo de corte y espesor máximo" },
    { id: "soldadora", nombre: "Soldadoras láser", uso: "Costura fina y rápida", cotizar: "material y espesor a soldar" },
    { id: "grabadora", nombre: "Grabadoras láser", uso: "Marcado de piezas y series", cotizar: "material y tamaño de la pieza" },
    { id: "impresora", nombre: "Impresoras 3D", uso: "Prototipos y piezas a medida", cotizar: "material y tamaño máximo de pieza" },
    { id: "compresor", nombre: "Compresores industriales", uso: "Aire para toda la planta", cotizar: "caudal, presión y horas de uso" },
    { id: "accesorios", nombre: "Accesorios e insumos", uso: "Extracción, filtros, aceites, repuestos", cotizar: "máquina y repuesto que necesitás" }
  ],

  servicios: [
    ["Instalación y puesta en marcha", "La máquina llega y queda produciendo."],
    ["Mantenimiento", "Preventivo y correctivo, con limpieza y cambio de filtros."],
    ["Reparación", "Asistencia técnica sobre el equipo que ya tenés."],
    ["Tableros e instalación eléctrica", "La potencia que pide cada máquina."],
    ["Puesta a tierra", "Protección para el equipo y para tu gente."],
    ["Extracción de humos", "Para corte, soldadura y grabado."]
  ]
};
