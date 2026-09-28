export { teams_save as "teams.save" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_SaveInputs = {};
/**
* | output |
* | --- |
* | "Save" |
*
* @param {Teams_SaveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_save: ((inputs?: Teams_SaveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_SaveInputs, {
    locale?: "en" | "pt";
}, {}>;
