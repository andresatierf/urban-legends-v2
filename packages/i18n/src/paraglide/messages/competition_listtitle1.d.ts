export { competition_listtitle1 as "competition.listTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Listtitle1Inputs = {};
/**
* | output |
* | --- |
* | "Competitions" |
*
* @param {Competition_Listtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_listtitle1: ((inputs?: Competition_Listtitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Listtitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
