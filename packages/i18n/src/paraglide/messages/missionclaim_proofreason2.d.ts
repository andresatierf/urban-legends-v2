export { missionclaim_proofreason2 as "missionClaim.proofReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Proofreason2Inputs = {};
/**
* | output |
* | --- |
* | "Photos that show the Mission done." |
*
* @param {Missionclaim_Proofreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_proofreason2: ((inputs?: Missionclaim_Proofreason2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Proofreason2Inputs, {
    locale?: "en" | "pt";
}, {}>;
