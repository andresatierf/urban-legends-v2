export { pushpreferences_roles1 as "pushPreferences.roles" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_Roles1Inputs = {};
/**
* | output |
* | --- |
* | "Roles" |
*
* @param {Pushpreferences_Roles1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_roles1: ((inputs?: Pushpreferences_Roles1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_Roles1Inputs, {
    locale?: "en" | "pt";
}, {}>;
