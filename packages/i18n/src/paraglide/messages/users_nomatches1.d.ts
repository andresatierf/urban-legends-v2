export { users_nomatches1 as "users.noMatches" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Users_Nomatches1Inputs = {};
/**
* | output |
* | --- |
* | "No one matches that search." |
*
* @param {Users_Nomatches1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const users_nomatches1: ((inputs?: Users_Nomatches1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Users_Nomatches1Inputs, {
    locale?: "en" | "pt";
}, {}>;
