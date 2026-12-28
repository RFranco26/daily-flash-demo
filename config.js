/*
 * Configuración del Daily Flash (demostración)
 * --------------------------------------------
 * Único archivo que hay que editar si cambia una regla. Guardar y recargar la página.
 *
 * codigos: Charge Type Code de la sección "Charges" del Final Audit -> dónde se suma.
 *   "hotel"   Ingreso hotel (ROOM_RENT)      "otros" Otros ingresos (SUNDRY, LAU, OUTLET)
 *   "eventos" Ingreso de eventos (ME)        "no"    no se captura (anticipos, saldo a favor)
 *   "40*" abarca todos los códigos de 4 dígitos que empiezan con 40.
 * Si un código no está aquí, la página pide su categoría y la recuerda.
 */
window.FLASH_CONFIG = {
  hotel: "Holiday Inn Express Guadalajara Vallarta Poniente",
  habitaciones: 163,
  direccion: "Carretera Guadalajara-Nogales No. 440, Fracc. San Juan de Ocotán, C.P. 45019, Guadalajara, Jalisco",
  telefono: "33 2994 1020",
  logoHotel: "logo-hotel.png", logos: "logos.png",
  aviso: "DEMOSTRACIÓN: las cifras son inventadas, no son resultados del hotel",
  codigos: {
    "1314": "hotel", "1321": "hotel",
    "40*": "eventos",
    "5100": "otros", "2000": "otros", "5900": "otros", "5920": "otros", "5930": "otros", "5931": "otros",
    "57*": "no", "8854": "no"
  }
};
