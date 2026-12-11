export { mission_completions as "mission.completions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_CompletionsInputs = {};
/**
* | output |
* | --- |
* | "Completions" |
*
* @param {Mission_CompletionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_completions: ((inputs?: Mission_CompletionsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_CompletionsInputs, {
    locale?: "en" | "pt";
}, {}>;
