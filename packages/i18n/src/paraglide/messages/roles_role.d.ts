export { roles_role as "roles.role" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_RoleInputs = {};
/**
* | output |
* | --- |
* | "Role" |
*
* @param {Roles_RoleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_role: ((inputs?: Roles_RoleInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_RoleInputs, {
    locale?: "en" | "pt";
}, {}>;
