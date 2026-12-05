export { managemissions_title1 as "manageMissions.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Title" |
*
* @param {Managemissions_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_title1: ((inputs?: Managemissions_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
