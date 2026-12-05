export { mission_yourclaims1 as "mission.yourClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Yourclaims1Inputs = {};
/**
* | output |
* | --- |
* | "Your team's claims" |
*
* @param {Mission_Yourclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_yourclaims1: ((inputs?: Mission_Yourclaims1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Yourclaims1Inputs, {
    locale?: "en" | "pt";
}, {}>;
