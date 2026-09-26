export { overview_registrationdates1 as "overview.registrationDates" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Registrationdates1Inputs = {
    from: NonNullable<unknown>;
    to: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Registration: {from} – {to}" |
*
* @param {Overview_Registrationdates1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_registrationdates1: ((inputs: Overview_Registrationdates1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Registrationdates1Inputs, {
    locale?: "en" | "pt";
}, {}>;
