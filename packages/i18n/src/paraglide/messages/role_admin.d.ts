export { role_admin as "role.admin" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Role_AdminInputs = {};
/**
* | output |
* | --- |
* | "Admin" |
*
* @param {Role_AdminInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const role_admin: ((inputs?: Role_AdminInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Role_AdminInputs, {
    locale?: "en" | "pt";
}, {}>;
