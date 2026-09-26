export { section_lifecycle as "section.lifecycle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_LifecycleInputs = {};
/**
* | output |
* | --- |
* | "Lifecycle" |
*
* @param {Section_LifecycleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_lifecycle: ((inputs?: Section_LifecycleInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_LifecycleInputs, {
    locale?: "en" | "pt";
}, {}>;
