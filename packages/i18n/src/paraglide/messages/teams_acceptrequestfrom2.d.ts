export { teams_acceptrequestfrom2 as "teams.acceptRequestFrom" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Acceptrequestfrom2Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Accept request from {name}" |
*
* @param {Teams_Acceptrequestfrom2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_acceptrequestfrom2: ((inputs: Teams_Acceptrequestfrom2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Acceptrequestfrom2Inputs, {
    locale?: "en" | "pt";
}, {}>;
