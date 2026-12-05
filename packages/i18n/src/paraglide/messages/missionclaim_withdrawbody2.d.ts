export { missionclaim_withdrawbody2 as "missionClaim.withdrawBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Withdrawbody2Inputs = {};
/**
* | output |
* | --- |
* | "The claim and its evidence are deleted, and your team can claim the mission again." |
*
* @param {Missionclaim_Withdrawbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_withdrawbody2: ((inputs?: Missionclaim_Withdrawbody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Withdrawbody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
