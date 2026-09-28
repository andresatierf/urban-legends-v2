export { teams_softdelete1 as "teams.softDelete" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Softdelete1Inputs = {};
/**
* | output |
* | --- |
* | "Delete team" |
*
* @param {Teams_Softdelete1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_softdelete1: ((inputs?: Teams_Softdelete1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Softdelete1Inputs, {
    locale?: "en" | "pt";
}, {}>;
