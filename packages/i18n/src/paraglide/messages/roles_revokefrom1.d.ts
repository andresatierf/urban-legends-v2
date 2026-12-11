export { roles_revokefrom1 as "roles.revokeFrom" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_Revokefrom1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Revoke role from {name}" |
*
* @param {Roles_Revokefrom1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_revokefrom1: ((inputs: Roles_Revokefrom1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_Revokefrom1Inputs, {
    locale?: "en" | "pt";
}, {}>;
