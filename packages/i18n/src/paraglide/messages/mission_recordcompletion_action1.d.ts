export { mission_recordcompletion_action1 as "mission.recordCompletion.action" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Action1Inputs = {};
/**
* | output |
* | --- |
* | "Record completion" |
*
* @param {Mission_Recordcompletion_Action1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_action1: ((inputs?: Mission_Recordcompletion_Action1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Action1Inputs, {
    locale?: "en" | "pt";
}, {}>;
