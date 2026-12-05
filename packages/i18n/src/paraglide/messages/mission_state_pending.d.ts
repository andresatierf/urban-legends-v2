export { mission_state_pending as "mission.state.pending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_State_PendingInputs = {};
/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Mission_State_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_state_pending: ((inputs?: Mission_State_PendingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_State_PendingInputs, {
    locale?: "en" | "pt";
}, {}>;
