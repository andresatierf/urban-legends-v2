export { ledger_postedon1 as "ledger.postedOn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Postedon1Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Posted {date}" |
*
* @param {Ledger_Postedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_postedon1: ((inputs: Ledger_Postedon1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Postedon1Inputs, {
    locale?: "en" | "pt";
}, {}>;
