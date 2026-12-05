export { mission_emptybody1 as "mission.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Missions show up here once the organisers open them." |
*
* @param {Mission_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_emptybody1: ((inputs?: Mission_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
