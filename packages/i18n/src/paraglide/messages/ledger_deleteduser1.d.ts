export { ledger_deleteduser1 as "ledger.deletedUser" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Deleteduser1Inputs = {
    index: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Deleted user {index}" |
*
* @param {Ledger_Deleteduser1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_deleteduser1: ((inputs: Ledger_Deleteduser1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Deleteduser1Inputs, {
    locale?: "en" | "pt";
}, {}>;
