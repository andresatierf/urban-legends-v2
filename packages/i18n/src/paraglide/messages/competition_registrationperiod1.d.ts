export { competition_registrationperiod1 as "competition.registrationPeriod" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Registrationperiod1Inputs = {
    start: NonNullable<unknown>;
    end: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Registration: {start} – {end}" |
*
* @param {Competition_Registrationperiod1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_registrationperiod1: ((inputs: Competition_Registrationperiod1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Registrationperiod1Inputs, {
    locale?: "en" | "pt";
}, {}>;
