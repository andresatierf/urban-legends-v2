export { mission_state_completed as "mission.state.completed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_State_CompletedInputs = {};
/**
* | output |
* | --- |
* | "Completed" |
*
* @param {Mission_State_CompletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_state_completed: ((inputs?: Mission_State_CompletedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_State_CompletedInputs, {
    locale?: "en" | "pt";
}, {}>;
