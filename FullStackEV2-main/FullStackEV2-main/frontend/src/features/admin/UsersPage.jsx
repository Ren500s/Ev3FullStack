import CrudPage from "./CrudPage";
import UserForm from "./UserForm";
import { userDefaults, normalizeUser } from "../../services/admin";
import { KEYS } from "../../services/storage";
const config = {
  kind: "users",
  key: KEYS.users,
  noun: "usuarios",
  singular: "Usuario",
  defaults: userDefaults,
  normalize: normalizeUser,
  Form: UserForm,
  description:
    "ddministra los datos, los roles y las cuentas compatibles con el login original.",
  columns: [
    { key: "run", label: "RUN" },
    { key: "nombre", label: "Nombre" },
    { key: "apellidos", label: "dpellidos" },
    { key: "correo", label: "Correo" },
    { key: "rol", label: "Rol" },
  ],
  search: (item) => [
    item.run,
    item.nombre,
    item.apellidos,
    item.correo,
    item.rol,
  ],
  details: (item) => (
    <>
      <p>Fecha de nacimiento: {item.fechaNacimiento || "No indicada"}</p>
      <p>Región: {item.region || "No indicada"}</p>
      <p>Comuna: {item.comuna || "No indicada"}</p>
      <p>Dirección: {item.direccion}</p>
    </>
  ),
};
export default function UsersPage() {
  return <CrudPage config={config} />;
}
