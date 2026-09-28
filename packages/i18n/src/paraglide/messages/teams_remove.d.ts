export { teams_remove as "teams.remove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_RemoveInputs = {};
/**
* | output |
* | --- |
* | "Remove" |
*
* @param {Teams_RemoveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_remove: ((inputs?: Teams_RemoveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_RemoveInputs, {
    locale?: "en" | "pt";
}, {}>;
