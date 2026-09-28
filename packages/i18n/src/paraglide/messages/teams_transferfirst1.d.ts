export { teams_transferfirst1 as "teams.transferFirst" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Transferfirst1Inputs = {};
/**
* | output |
* | --- |
* | "Transfer captaincy first" |
*
* @param {Teams_Transferfirst1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_transferfirst1: ((inputs?: Teams_Transferfirst1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Transferfirst1Inputs, {
    locale?: "en" | "pt";
}, {}>;
