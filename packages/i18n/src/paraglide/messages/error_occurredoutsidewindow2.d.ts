export { error_occurredoutsidewindow2 as "error.occurredOutsideWindow" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Occurredoutsidewindow2Inputs = {};
/**
* | output |
* | --- |
* | "That time is outside the scoring window, or still in the future." |
*
* @param {Error_Occurredoutsidewindow2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_occurredoutsidewindow2: ((inputs?: Error_Occurredoutsidewindow2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Occurredoutsidewindow2Inputs, {
    locale?: "en" | "pt";
}, {}>;
