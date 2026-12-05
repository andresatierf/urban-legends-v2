export { missions_state_left as "missions.state.left" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_State_LeftInputs = {
    count: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{count} left" |
*
* @param {Missions_State_LeftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_state_left: ((inputs: Missions_State_LeftInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_State_LeftInputs, {
    locale?: "en" | "pt";
}, {}>;
