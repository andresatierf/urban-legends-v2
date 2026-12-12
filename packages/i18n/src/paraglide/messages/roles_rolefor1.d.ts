export { roles_rolefor1 as "roles.roleFor" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_Rolefor1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Role for {name}" |
*
* @param {Roles_Rolefor1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_rolefor1: ((inputs: Roles_Rolefor1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_Rolefor1Inputs, {
    locale?: "en" | "pt";
}, {}>;
