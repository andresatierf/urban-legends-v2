export { ledger_post as "ledger.post" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_PostInputs = {};
/**
* | output |
* | --- |
* | "Post adjustment" |
*
* @param {Ledger_PostInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_post: ((inputs?: Ledger_PostInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_PostInputs, {
    locale?: "en" | "pt";
}, {}>;
