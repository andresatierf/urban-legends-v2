export { teams_emptytitle1 as "teams.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No teams yet" |
*
* @param {Teams_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_emptytitle1: ((inputs?: Teams_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
