export { missionclaim_status_withdrawn1 as "missionClaim.status.withdrawn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Status_Withdrawn1Inputs = {};
/**
* | output |
* | --- |
* | "Withdrawn" |
*
* @param {Missionclaim_Status_Withdrawn1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_status_withdrawn1: ((inputs?: Missionclaim_Status_Withdrawn1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Status_Withdrawn1Inputs, {
    locale?: "en" | "pt";
}, {}>;
