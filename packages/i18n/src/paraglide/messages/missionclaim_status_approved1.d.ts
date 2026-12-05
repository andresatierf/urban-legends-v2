export { missionclaim_status_approved1 as "missionClaim.status.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Status_Approved1Inputs = {};
/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Missionclaim_Status_Approved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_status_approved1: ((inputs?: Missionclaim_Status_Approved1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Status_Approved1Inputs, {
    locale?: "en" | "pt";
}, {}>;
