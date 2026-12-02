// Ejecuta scripts originales sin transformarlos ni duplicar su lógica.
// Cada caso usa un iframe nuevo y el DOM del HTML real, sin recursos externos.
export async function abrirModulo(carpeta, archivo = carpeta) {
  const respuesta = await fetch(`/base/${carpeta}/${archivo}.html`);
  if (!respuesta.ok) throw new Error(`No se encontró ${carpeta}/${archivo}.html`);
  const html = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
  html.querySelectorAll('script, img, link, iframe, video, audio, source').forEach(nodo => nodo.remove());
  const frame = document.createElement('iframe');
  frame.hidden = true;
  document.body.appendChild(frame);
  const w = frame.contentWindow;
  w.document.body.innerHTML = html.body.innerHTML;
  w.alert = jasmine.createSpy('alert');
  w.confirm = jasmine.createSpy('confirm').and.returnValue(true);
  w.scrollTo = jasmine.createSpy('scrollTo');
  try {
    await new Promise((resolve, reject) => {
      w.addEventListener('error', e => { e.preventDefault(); reject(e.error || new Error(e.message)); });
      const script = w.document.createElement('script');
      script.src = `/base/${carpeta}/${archivo}.js`;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`No se pudo cargar ${script.src}`));
      w.document.body.appendChild(script);
    });
  } catch (error) { frame.remove(); throw error; }
  return { w, doc:w.document, cerrar:() => frame.remove() };
}
export function leer(clave) { return JSON.parse(localStorage.getItem(clave)); }
export function guardar(clave, valor) { localStorage.setItem(clave,JSON.stringify(valor)); }
