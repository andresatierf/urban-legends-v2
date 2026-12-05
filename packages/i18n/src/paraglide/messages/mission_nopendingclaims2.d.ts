export { mission_nopendingclaims2 as "mission.noPendingClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Nopendingclaims2Inputs = {};
/**
* | output |
* | --- |
* | "No pending claims" |
*
* @param {Mission_Nopendingclaims2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_nopendingclaims2: ((inputs?: Mission_Nopendingclaims2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Nopendingclaims2Inputs, {
    locale?: "en" | "pt";
}, {}>;
