export { roles_addnamed1 as "roles.addNamed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_Addnamed1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Add {name}" |
*
* @param {Roles_Addnamed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_addnamed1: ((inputs: Roles_Addnamed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_Addnamed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
