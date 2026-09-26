export { competition_openonweb2 as "competition.openOnWeb" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Openonweb2Inputs = {};
/**
* | output |
* | --- |
* | "Open on the web" |
*
* @param {Competition_Openonweb2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_openonweb2: ((inputs?: Competition_Openonweb2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Openonweb2Inputs, {
    locale?: "en" | "pt";
}, {}>;
