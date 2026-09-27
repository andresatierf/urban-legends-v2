export { teams_emptybody1 as "teams.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Teams appear here as they are created." |
*
* @param {Teams_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_emptybody1: ((inputs?: Teams_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
