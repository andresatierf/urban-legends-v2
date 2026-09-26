export { section_manage as "section.manage" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_ManageInputs = {};
/**
* | output |
* | --- |
* | "Manage" |
*
* @param {Section_ManageInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_manage: ((inputs?: Section_ManageInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_ManageInputs, {
    locale?: "en" | "pt";
}, {}>;
