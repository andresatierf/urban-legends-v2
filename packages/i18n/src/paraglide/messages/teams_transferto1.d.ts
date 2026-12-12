export { teams_transferto1 as "teams.transferTo" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Transferto1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Make {name} Captain" |
*
* @param {Teams_Transferto1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_transferto1: ((inputs: Teams_Transferto1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Transferto1Inputs, {
    locale?: "en" | "pt";
}, {}>;
