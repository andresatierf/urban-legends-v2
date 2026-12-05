export { mission_recordcompletion_note1 as "mission.recordCompletion.note" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Note1Inputs = {};
/**
* | output |
* | --- |
* | "Note" |
*
* @param {Mission_Recordcompletion_Note1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_note1: ((inputs?: Mission_Recordcompletion_Note1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Note1Inputs, {
    locale?: "en" | "pt";
}, {}>;
