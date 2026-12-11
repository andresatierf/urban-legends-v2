export { teams_acceptname1 as "teams.acceptName" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Acceptname1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Accept {name}" |
*
* @param {Teams_Acceptname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_acceptname1: ((inputs: Teams_Acceptname1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Acceptname1Inputs, {
    locale?: "en" | "pt";
}, {}>;
