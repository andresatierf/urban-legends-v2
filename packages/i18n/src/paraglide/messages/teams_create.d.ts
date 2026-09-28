export { teams_create as "teams.create" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_CreateInputs = {};
/**
* | output |
* | --- |
* | "Create a Team" |
*
* @param {Teams_CreateInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_create: ((inputs?: Teams_CreateInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_CreateInputs, {
    locale?: "en" | "pt";
}, {}>;
