export { mission_recordcompletion_teamrequired2 as "mission.recordCompletion.teamRequired" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Teamrequired2Inputs = {};
/**
* | output |
* | --- |
* | "Choose the Team that completed the mission." |
*
* @param {Mission_Recordcompletion_Teamrequired2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_teamrequired2: ((inputs?: Mission_Recordcompletion_Teamrequired2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Teamrequired2Inputs, {
    locale?: "en" | "pt";
}, {}>;
