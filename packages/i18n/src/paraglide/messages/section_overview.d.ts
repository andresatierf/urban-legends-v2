export { section_overview as "section.overview" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_OverviewInputs = {};
/**
* | output |
* | --- |
* | "Overview" |
*
* @param {Section_OverviewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_overview: ((inputs?: Section_OverviewInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_OverviewInputs, {
    locale?: "en" | "pt";
}, {}>;
