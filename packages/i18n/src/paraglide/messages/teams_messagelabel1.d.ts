export { teams_messagelabel1 as "teams.messageLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Messagelabel1Inputs = {};
/**
* | output |
* | --- |
* | "Message (optional)" |
*
* @param {Teams_Messagelabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_messagelabel1: ((inputs?: Teams_Messagelabel1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Messagelabel1Inputs, {
    locale?: "en" | "pt";
}, {}>;
