export { missions_state_completed as "missions.state.completed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_State_CompletedInputs = {};
/**
* | output |
* | --- |
* | "Completed" |
*
* @param {Missions_State_CompletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_state_completed: ((inputs?: Missions_State_CompletedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_State_CompletedInputs, {
    locale?: "en" | "pt";
}, {}>;
