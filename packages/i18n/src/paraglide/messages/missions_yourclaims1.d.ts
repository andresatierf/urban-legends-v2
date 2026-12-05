export { missions_yourclaims1 as "missions.yourClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Yourclaims1Inputs = {};
/**
* | output |
* | --- |
* | "Your team's claims" |
*
* @param {Missions_Yourclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_yourclaims1: ((inputs?: Missions_Yourclaims1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Yourclaims1Inputs, {
    locale?: "en" | "pt";
}, {}>;
