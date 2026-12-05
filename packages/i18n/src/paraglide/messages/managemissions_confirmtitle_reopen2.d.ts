export { managemissions_confirmtitle_reopen2 as "manageMissions.confirmTitle.reopen" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Confirmtitle_Reopen2Inputs = {};
/**
* | output |
* | --- |
* | "Reopen this mission?" |
*
* @param {Managemissions_Confirmtitle_Reopen2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_confirmtitle_reopen2: ((inputs?: Managemissions_Confirmtitle_Reopen2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Confirmtitle_Reopen2Inputs, {
    locale?: "en" | "pt";
}, {}>;
