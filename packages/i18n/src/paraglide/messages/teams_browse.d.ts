export { teams_browse as "teams.browse" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_BrowseInputs = {};
/**
* | output |
* | --- |
* | "Browse Teams" |
*
* @param {Teams_BrowseInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_browse: ((inputs?: Teams_BrowseInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_BrowseInputs, {
    locale?: "en" | "pt";
}, {}>;
