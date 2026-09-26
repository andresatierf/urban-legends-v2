export { status_ended as "status.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Status_EndedInputs = {};
/**
* | output |
* | --- |
* | "Ended" |
*
* @param {Status_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const status_ended: ((inputs?: Status_EndedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Status_EndedInputs, {
    locale?: "en" | "pt";
}, {}>;
