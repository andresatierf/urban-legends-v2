export { mission_state_left as "mission.state.left" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_State_LeftInputs = {
    count: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{count} left" |
*
* @param {Mission_State_LeftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_state_left: ((inputs: Mission_State_LeftInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_State_LeftInputs, {
    locale?: "en" | "pt";
}, {}>;
