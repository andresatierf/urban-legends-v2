export { teams_edit as "teams.edit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_EditInputs = {};
/**
* | output |
* | --- |
* | "Edit team" |
*
* @param {Teams_EditInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_edit: ((inputs?: Teams_EditInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_EditInputs, {
    locale?: "en" | "pt";
}, {}>;
