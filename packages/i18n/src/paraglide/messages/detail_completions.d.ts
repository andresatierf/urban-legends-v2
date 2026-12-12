export { detail_completions as "detail.completions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_CompletionsInputs = {};
/**
* | output |
* | --- |
* | "Completions per team" |
*
* @param {Detail_CompletionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_completions: ((inputs?: Detail_CompletionsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_CompletionsInputs, {
    locale?: "en" | "pt";
}, {}>;
