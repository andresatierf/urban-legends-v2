export { teams_joinpolicy_open1 as "teams.joinPolicy.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Joinpolicy_Open1Inputs = {};
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Teams_Joinpolicy_Open1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_joinpolicy_open1: ((inputs?: Teams_Joinpolicy_Open1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Joinpolicy_Open1Inputs, {
    locale?: "en" | "pt";
}, {}>;
