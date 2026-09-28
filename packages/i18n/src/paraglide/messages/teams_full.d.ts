export { teams_full as "teams.full" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_FullInputs = {};
/**
* | output |
* | --- |
* | "Full" |
*
* @param {Teams_FullInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_full: ((inputs?: Teams_FullInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_FullInputs, {
    locale?: "en" | "pt";
}, {}>;
