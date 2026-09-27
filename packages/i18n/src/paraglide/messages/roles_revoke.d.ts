export { roles_revoke as "roles.revoke" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_RevokeInputs = {};
/**
* | output |
* | --- |
* | "Revoke" |
*
* @param {Roles_RevokeInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_revoke: ((inputs?: Roles_RevokeInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_RevokeInputs, {
    locale?: "en" | "pt";
}, {}>;
