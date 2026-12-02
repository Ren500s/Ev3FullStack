export const regions = {
  Metropolitana: ['Santiago', 'Puente Alto', 'Maipú', 'La Florida', 'Las Condes'],
  Valparaíso: ['Valparaíso', 'Viña del Mar', 'Quilpué', 'Villa Alemana'],
  Biobío: ['Concepción', 'Talcahuano', 'Los Ángeles', 'Coronel'],
};
// Compatibilidad con las cuentas guardadas por la aplicación anterior de Alejandro.
export const normalizeRegion = region => ({ Valparaiso: 'Valparaíso', Biobio: 'Biobío' }[region] || region);
