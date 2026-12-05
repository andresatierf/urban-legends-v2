export { managemissions_confirmtitle_remove2 as "manageMissions.confirmTitle.remove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Confirmtitle_Remove2Inputs = {};
/**
* | output |
* | --- |
* | "Delete this draft?" |
*
* @param {Managemissions_Confirmtitle_Remove2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_confirmtitle_remove2: ((inputs?: Managemissions_Confirmtitle_Remove2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Confirmtitle_Remove2Inputs, {
    locale?: "en" | "pt";
}, {}>;
