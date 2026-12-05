export { mission_unlimited as "mission.unlimited" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_UnlimitedInputs = {};
/**
* | output |
* | --- |
* | "No limit on completions" |
*
* @param {Mission_UnlimitedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_unlimited: ((inputs?: Mission_UnlimitedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_UnlimitedInputs, {
    locale?: "en" | "pt";
}, {}>;
