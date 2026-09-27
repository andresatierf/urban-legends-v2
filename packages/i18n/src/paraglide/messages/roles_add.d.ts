export { roles_add as "roles.add" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_AddInputs = {};
/**
* | output |
* | --- |
* | "Add" |
*
* @param {Roles_AddInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_add: ((inputs?: Roles_AddInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_AddInputs, {
    locale?: "en" | "pt";
}, {}>;
