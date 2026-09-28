export { teams_newtitle1 as "teams.newTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Newtitle1Inputs = {};
/**
* | output |
* | --- |
* | "New team" |
*
* @param {Teams_Newtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_newtitle1: ((inputs?: Teams_Newtitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Newtitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
