export { role_reviewer as "role.reviewer" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Role_ReviewerInputs = {};
/**
* | output |
* | --- |
* | "Reviewer" |
*
* @param {Role_ReviewerInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const role_reviewer: ((inputs?: Role_ReviewerInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Role_ReviewerInputs, {
    locale?: "en" | "pt";
}, {}>;
