export { role_competitionmanager1 as "role.competitionManager" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Role_Competitionmanager1Inputs = {};
/**
* | output |
* | --- |
* | "Competition manager" |
*
* @param {Role_Competitionmanager1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const role_competitionmanager1: ((inputs?: Role_Competitionmanager1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Role_Competitionmanager1Inputs, {
    locale?: "en" | "pt";
}, {}>;
