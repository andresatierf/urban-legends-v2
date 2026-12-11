export { mission_filter as "mission.filter" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_FilterInputs = {};
/**
* | output |
* | --- |
* | "Show" |
*
* @param {Mission_FilterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_filter: ((inputs?: Mission_FilterInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_FilterInputs, {
    locale?: "en" | "pt";
}, {}>;
