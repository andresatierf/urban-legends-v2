export { roles_none as "roles.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_NoneInputs = {};
/**
* | output |
* | --- |
* | "No one holds a role yet. Add a person below to share the work." |
*
* @param {Roles_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_none: ((inputs?: Roles_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
