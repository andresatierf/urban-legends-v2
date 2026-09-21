export { appname1 as "appName" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Appname1Inputs = {};
/**
* | output |
* | --- |
* | "Urban Legends" |
*
* @param {Appname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const appname1: ((inputs?: Appname1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Appname1Inputs, {
    locale?: "en" | "pt";
}, {}>;
