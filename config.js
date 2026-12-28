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
  hotel: "Hotel de demostración",
  habitaciones: 163,
  codigos: {
    "1314": "hotel", "1321": "hotel",
    "40*": "eventos",
    "5100": "otros", "2000": "otros", "5900": "otros", "5920": "otros", "5930": "otros", "5931": "otros",
    "57*": "no", "8854": "no"
  }
};
