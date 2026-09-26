export { section_placeholder as "section.placeholder" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_PlaceholderInputs = {};
/**
* | output |
* | --- |
* | "This section is coming soon." |
*
* @param {Section_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_placeholder: ((inputs?: Section_PlaceholderInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_PlaceholderInputs, {
    locale?: "en" | "pt";
}, {}>;
