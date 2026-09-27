export { teams_deletedgroup1 as "teams.deletedGroup" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Deletedgroup1Inputs = {};
/**
* | output |
* | --- |
* | "Deleted" |
*
* @param {Teams_Deletedgroup1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_deletedgroup1: ((inputs?: Teams_Deletedgroup1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Deletedgroup1Inputs, {
    locale?: "en" | "pt";
}, {}>;
