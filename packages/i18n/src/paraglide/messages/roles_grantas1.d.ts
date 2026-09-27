export { roles_grantas1 as "roles.grantAs" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_Grantas1Inputs = {};
/**
* | output |
* | --- |
* | "Role to grant" |
*
* @param {Roles_Grantas1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_grantas1: ((inputs?: Roles_Grantas1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_Grantas1Inputs, {
    locale?: "en" | "pt";
}, {}>;
