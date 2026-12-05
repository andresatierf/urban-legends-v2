export { missionclaim_withdraw1 as "missionClaim.withdraw" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Withdraw1Inputs = {};
/**
* | output |
* | --- |
* | "Withdraw claim" |
*
* @param {Missionclaim_Withdraw1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_withdraw1: ((inputs?: Missionclaim_Withdraw1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Withdraw1Inputs, {
    locale?: "en" | "pt";
}, {}>;
