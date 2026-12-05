export { mission_pendingclaims1 as "mission.pendingClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Pendingclaims1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending claim" |
* | "other" | "{count} pending claims" |
*
* @param {Mission_Pendingclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_pendingclaims1: ((inputs: Mission_Pendingclaims1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Pendingclaims1Inputs, {
    locale?: "en" | "pt";
}, {}>;
