import { useRef, useState } from "react";
import { useApi } from "../../services/useApi";
import { solicitarPrivado } from "../../services/api";
import { useSesion } from "../../services/useSesion";
import { actualizarSesion } from "../../auth";
import { normalizeFields, validateProduct, validateUser, ValidationError } from "../../services/validation";
import Notice from "../../components/Notice";
import ConfirmDialog from "../../components/ConfirmDialog";
import DataTable from "../../components/DataTable";
export default function CrudPage({ config }) {
  const esProducto = config.kind === "products";
  const ruta = esProducto ? "/productos" : "/usuarios";
  const { datos, error, recargar } = useApi(ruta, !esProducto);
  const items = (datos || []).map(config.normalize);
  const sesion = useSesion();
  const editable = sesion?.rol === "ADMIN";
  const revision = datos;
  const [guardando, setGuardando] = useState(false);
  const [editor, setEditor] = useState({
    values: { ...config.defaults },
    index: null,
    revision,
  });
  const [errors, setErrors] = useState({}),
    [notice, setNotice] = useState({}),
    [deletion, setDeletion] = useState(null),
    [generation, setGeneration] = useState(0);
  const formRef = useRef(null);
  function reset() {
    setEditor({ values: { ...config.defaults }, index: null, revision });
    setErrors({});
    setGeneration((generation) => generation + 1);
  }
  function edit(record, index) {
    setEditor({ values: { ...record }, index, revision });
    setErrors({});
    setNotice({});
    setGeneration((generation) => generation + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() =>
      formRef.current?.querySelector("input")?.focus({ preventScroll: true }),
    );
  }
  async function submit(event) {
    event.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      const registro = normalizeFields(Object.fromEntries(
        Object.keys(config.defaults).map(campo => [campo, editor.values[campo] ?? config.defaults[campo]]),
      ));
      const fallos = esProducto ? validateProduct(registro) : validateUser(
        { ...registro, password: registro.password || (editor.values.id ? "temporal" : "") },
        items, editor.index,
      );
      if (Object.keys(fallos).length) throw new ValidationError(fallos);
      if (esProducto) {
        registro.precio = Number(registro.precio);
        registro.stock = Number(registro.stock);
        registro.stockCritico = registro.stockCritico === "" ? null : Number(registro.stockCritico);
      } else {
        registro.rol = { Administrador: "ADMIN", Vendedor: "VENDEDOR", Cliente: "CLIENTE" }[registro.rol];
        registro.password ||= null;
        registro.fechaNacimiento ||= null;
        registro.run = registro.run.toUpperCase();
      }
      const id = editor.values.id;
      const guardado = await solicitarPrivado(id ? `${ruta}/${id}` : ruta, { metodo: id ? "PUT" : "POST", datos: registro });
      if (!esProducto && id != null && id === sesion?.id) {
        actualizarSesion(registro.password ? null : guardado);
      }
      recargar();
      setNotice({
        message:
          editor.index === null
            ? `${config.singular} creado correctamente.`
            : `${config.singular} actualizado correctamente.`,
      });
      reset();
    } catch (error) {
      setErrors(error.fields || {});
      setNotice({ message: error.message, error: true });
      requestAnimationFrame(() =>
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus(),
      );
    } finally {
      setGuardando(false);
    }
  }
  async function confirmDeletion() {
    try {
      await solicitarPrivado(`${ruta}/${deletion.record.id}`, { metodo: "DELETE" });
      if (!esProducto && deletion.record.id === sesion?.id) actualizarSesion(null);
      recargar();
      setNotice({ message: `${config.singular} eliminado correctamente.` });
      reset();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
    setDeletion(null);
  }
  const Form = config.Form;
  return (
    <>
      <header className="admin-header">
        <h1>{editable ? "Administrar " : "Consultar "}{config.noun}</h1>
        {editable && <p className="muted mb-0">{config.description}</p>}
      </header>
      <Notice error={notice.error || Boolean(error)}>{notice.message || error}</Notice>
      {editable && <section className="gamer-panel mb-4">
        <h2>
          {editor.index === null
            ? `Crear ${config.singular.toLowerCase()}`
            : `Editar ${config.singular.toLowerCase()}`}
        </h2>
        <form ref={formRef} noValidate onSubmit={submit}>
          <Form
            key={generation}
            values={editor.values}
            errors={errors}
            onChange={(values) => setEditor({ ...editor, values })}
          />
          <div className="actions mt-4">
            <button className="btn btn-gamer" type="submit" disabled={guardando}>
              {editor.index === null
                ? `Guardar ${config.singular.toLowerCase()}`
                : "Guardar cambios"}
            </button>
            <button
              className="btn btn-outline-gamer"
              type="button"
              onClick={reset}
            >
              Cancelar
            </button>
          </div>
        </form>
      </section>}
      <DataTable
        items={items}
        columns={config.columns}
        noun={config.noun}
        onEdit={editable ? edit : undefined}
        onDelete={editable ? record => setDeletion({ record }) : undefined}
        renderDetails={config.details}
        searchableValues={config.search}
      />
      <ConfirmDialog
        open={Boolean(deletion)}
        title={`Eliminar ${config.singular.toLowerCase()}`}
        onCancel={() => setDeletion(null)}
        onConfirm={confirmDeletion}
      >
        <p>
          ¿Deseas eliminar a <strong>{deletion?.record.nombre}</strong>?
        </p>
      </ConfirmDialog>
    </>
  );
}
