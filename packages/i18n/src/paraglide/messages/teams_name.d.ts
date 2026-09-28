export { teams_name as "teams.name" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_NameInputs = {};
/**
* | output |
* | --- |
* | "Name" |
*
* @param {Teams_NameInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_name: ((inputs?: Teams_NameInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_NameInputs, {
    locale?: "en" | "pt";
}, {}>;
