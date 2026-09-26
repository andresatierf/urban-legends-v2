export { section_roles as "section.roles" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_RolesInputs = {};
/**
* | output |
* | --- |
* | "Roles" |
*
* @param {Section_RolesInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_roles: ((inputs?: Section_RolesInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_RolesInputs, {
    locale?: "en" | "pt";
}, {}>;
