export { common_opensinbrowser2 as "common.opensInBrowser" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Common_Opensinbrowser2Inputs = {};
/**
* | output |
* | --- |
* | "Opens in your browser" |
*
* @param {Common_Opensinbrowser2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const common_opensinbrowser2: ((inputs?: Common_Opensinbrowser2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Common_Opensinbrowser2Inputs, {
    locale?: "en" | "pt";
}, {}>;
