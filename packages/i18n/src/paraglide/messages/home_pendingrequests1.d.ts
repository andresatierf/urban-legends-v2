export { home_pendingrequests1 as "home.pendingRequests" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Home_Pendingrequests1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending join request" |
* | "other" | "{count} pending join requests" |
*
* @param {Home_Pendingrequests1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const home_pendingrequests1: ((inputs: Home_Pendingrequests1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Home_Pendingrequests1Inputs, {
    locale?: "en" | "pt";
}, {}>;
