export { mission_recordcompletion_noteinvalid2 as "mission.recordCompletion.noteInvalid" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Noteinvalid2Inputs = {
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "A note needs 1 to {max} characters." |
*
* @param {Mission_Recordcompletion_Noteinvalid2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_noteinvalid2: ((inputs: Mission_Recordcompletion_Noteinvalid2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Noteinvalid2Inputs, {
    locale?: "en" | "pt";
}, {}>;
