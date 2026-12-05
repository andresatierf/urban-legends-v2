export { mission_emptytitle1 as "mission.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No missions yet" |
*
* @param {Mission_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_emptytitle1: ((inputs?: Mission_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
