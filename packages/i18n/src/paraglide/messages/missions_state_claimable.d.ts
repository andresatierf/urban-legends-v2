export { missions_state_claimable as "missions.state.claimable" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_State_ClaimableInputs = {};
/**
* | output |
* | --- |
* | "Claimable" |
*
* @param {Missions_State_ClaimableInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_state_claimable: ((inputs?: Missions_State_ClaimableInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_State_ClaimableInputs, {
    locale?: "en" | "pt";
}, {}>;
