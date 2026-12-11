export { teams_none as "teams.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_NoneInputs = {};
/**
* | output |
* | --- |
* | "No teams yet. Teams appear here as they are created." |
*
* @param {Teams_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_none: ((inputs?: Teams_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
