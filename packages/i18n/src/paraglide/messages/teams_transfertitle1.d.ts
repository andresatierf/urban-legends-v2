export { teams_transfertitle1 as "teams.transferTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Transfertitle1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Make {name} the Captain?" |
*
* @param {Teams_Transfertitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_transfertitle1: ((inputs: Teams_Transfertitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Transfertitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
