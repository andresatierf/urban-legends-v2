export { managemissions_create1 as "manageMissions.create" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Create1Inputs = {};
/**
* | output |
* | --- |
* | "Create mission" |
*
* @param {Managemissions_Create1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_create1: ((inputs?: Managemissions_Create1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Create1Inputs, {
    locale?: "en" | "pt";
}, {}>;
