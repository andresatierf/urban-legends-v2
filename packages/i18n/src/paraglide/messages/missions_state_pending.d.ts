export { missions_state_pending as "missions.state.pending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_State_PendingInputs = {};
/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Missions_State_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_state_pending: ((inputs?: Missions_State_PendingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_State_PendingInputs, {
    locale?: "en" | "pt";
}, {}>;
