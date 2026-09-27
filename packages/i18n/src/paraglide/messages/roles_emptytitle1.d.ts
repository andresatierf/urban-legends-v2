export { roles_emptytitle1 as "roles.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No roles yet" |
*
* @param {Roles_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_emptytitle1: ((inputs?: Roles_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
