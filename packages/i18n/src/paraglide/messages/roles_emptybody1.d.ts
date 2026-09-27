export { roles_emptybody1 as "roles.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Add a person below to share the work." |
*
* @param {Roles_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_emptybody1: ((inputs?: Roles_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
