export { teams_transfer as "teams.transfer" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_TransferInputs = {};
/**
* | output |
* | --- |
* | "Transfer captaincy" |
*
* @param {Teams_TransferInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_transfer: ((inputs?: Teams_TransferInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_TransferInputs, {
    locale?: "en" | "pt";
}, {}>;
