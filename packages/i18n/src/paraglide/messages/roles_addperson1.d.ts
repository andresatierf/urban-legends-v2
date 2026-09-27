export { roles_addperson1 as "roles.addPerson" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_Addperson1Inputs = {};
/**
* | output |
* | --- |
* | "Add person" |
*
* @param {Roles_Addperson1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_addperson1: ((inputs?: Roles_Addperson1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_Addperson1Inputs, {
    locale?: "en" | "pt";
}, {}>;
