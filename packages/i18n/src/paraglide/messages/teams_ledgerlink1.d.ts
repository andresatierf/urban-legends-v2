export { teams_ledgerlink1 as "teams.ledgerLink" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Ledgerlink1Inputs = {};
/**
* | output |
* | --- |
* | "Points history" |
*
* @param {Teams_Ledgerlink1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_ledgerlink1: ((inputs?: Teams_Ledgerlink1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Ledgerlink1Inputs, {
    locale?: "en" | "pt";
}, {}>;
