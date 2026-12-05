export { claim_withdraw as "claim.withdraw" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_WithdrawInputs = {};
/**
* | output |
* | --- |
* | "Withdraw claim" |
*
* @param {Claim_WithdrawInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_withdraw: ((inputs?: Claim_WithdrawInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_WithdrawInputs, {
    locale?: "en" | "pt";
}, {}>;
