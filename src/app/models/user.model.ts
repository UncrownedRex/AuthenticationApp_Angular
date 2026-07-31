// Representa la respuesta del endpoint GET /api/users/me
// El controlador (UsersController.Me) devuelve un objeto anónimo con
// Id, Email, Nombre, Roles. ASP.NET Core serializa a JSON usando
// camelCase por defecto, por eso aquí se mapean en minúscula.
export interface User {
  id: string;
  email: string;
  nombre: string;
  roles: string[];
}
