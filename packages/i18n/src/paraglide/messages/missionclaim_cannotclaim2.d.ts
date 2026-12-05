export { missionclaim_cannotclaim2 as "missionClaim.cannotClaim" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Cannotclaim2Inputs = {};
/**
* | output |
* | --- |
* | "You can't claim this mission" |
*
* @param {Missionclaim_Cannotclaim2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_cannotclaim2: ((inputs?: Missionclaim_Cannotclaim2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Cannotclaim2Inputs, {
    locale?: "en" | "pt";
}, {}>;
