export { teams_softdeletebody2 as "teams.softDeleteBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Softdeletebody2Inputs = {};
/**
* | output |
* | --- |
* | "Its members leave it, its pending requests and invites are cancelled and its name is freed. Members are notified." |
*
* @param {Teams_Softdeletebody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_softdeletebody2: ((inputs?: Teams_Softdeletebody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Softdeletebody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
