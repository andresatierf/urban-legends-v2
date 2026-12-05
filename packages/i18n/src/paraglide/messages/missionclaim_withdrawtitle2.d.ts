export { missionclaim_withdrawtitle2 as "missionClaim.withdrawTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Withdrawtitle2Inputs = {};
/**
* | output |
* | --- |
* | "Withdraw this claim?" |
*
* @param {Missionclaim_Withdrawtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_withdrawtitle2: ((inputs?: Missionclaim_Withdrawtitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Withdrawtitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
