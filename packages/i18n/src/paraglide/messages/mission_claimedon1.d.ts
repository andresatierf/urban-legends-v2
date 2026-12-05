export { mission_claimedon1 as "mission.claimedOn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Claimedon1Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Claimed on {date}" |
*
* @param {Mission_Claimedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_claimedon1: ((inputs: Mission_Claimedon1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Claimedon1Inputs, {
    locale?: "en" | "pt";
}, {}>;
