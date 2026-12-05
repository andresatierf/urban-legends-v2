export { managemissions_emptybody2 as "manageMissions.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Emptybody2Inputs = {};
/**
* | output |
* | --- |
* | "A new mission starts as a draft that Teams don't see." |
*
* @param {Managemissions_Emptybody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_emptybody2: ((inputs?: Managemissions_Emptybody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Emptybody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
