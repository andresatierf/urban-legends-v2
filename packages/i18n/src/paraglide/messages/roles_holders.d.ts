export { roles_holders as "roles.holders" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_HoldersInputs = {};
/**
* | output |
* | --- |
* | "People with a role" |
*
* @param {Roles_HoldersInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_holders: ((inputs?: Roles_HoldersInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_HoldersInputs, {
    locale?: "en" | "pt";
}, {}>;
