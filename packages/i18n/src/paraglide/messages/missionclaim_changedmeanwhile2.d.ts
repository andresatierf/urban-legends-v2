export { missionclaim_changedmeanwhile2 as "missionClaim.changedMeanwhile" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Changedmeanwhile2Inputs = {};
/**
* | output |
* | --- |
* | "This claim changed in the meantime. Check it and try again." |
*
* @param {Missionclaim_Changedmeanwhile2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_changedmeanwhile2: ((inputs?: Missionclaim_Changedmeanwhile2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Changedmeanwhile2Inputs, {
    locale?: "en" | "pt";
}, {}>;
