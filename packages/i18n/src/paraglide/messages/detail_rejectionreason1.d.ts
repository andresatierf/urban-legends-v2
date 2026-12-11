export { detail_rejectionreason1 as "detail.rejectionReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_Rejectionreason1Inputs = {};
/**
* | output |
* | --- |
* | "Rejection reason" |
*
* @param {Detail_Rejectionreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_rejectionreason1: ((inputs?: Detail_Rejectionreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_Rejectionreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
