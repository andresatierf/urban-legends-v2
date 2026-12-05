export { mission_state_claimable as "mission.state.claimable" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_State_ClaimableInputs = {};
/**
* | output |
* | --- |
* | "Claimable" |
*
* @param {Mission_State_ClaimableInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_state_claimable: ((inputs?: Mission_State_ClaimableInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_State_ClaimableInputs, {
    locale?: "en" | "pt";
}, {}>;
