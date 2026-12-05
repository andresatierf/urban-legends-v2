export { missionclaim_reviewqueueempty3 as "missionClaim.reviewQueueEmpty" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Reviewqueueempty3Inputs = {};
/**
* | output |
* | --- |
* | "Pending claims from the teams you review show up here, oldest first." |
*
* @param {Missionclaim_Reviewqueueempty3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_reviewqueueempty3: ((inputs?: Missionclaim_Reviewqueueempty3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Reviewqueueempty3Inputs, {
    locale?: "en" | "pt";
}, {}>;
