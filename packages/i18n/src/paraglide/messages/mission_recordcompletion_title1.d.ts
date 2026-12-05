export { mission_recordcompletion_title1 as "mission.recordCompletion.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Record a completion" |
*
* @param {Mission_Recordcompletion_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_title1: ((inputs?: Mission_Recordcompletion_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
