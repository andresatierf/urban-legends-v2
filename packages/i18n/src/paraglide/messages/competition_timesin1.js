/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ timezone: NonNullable<unknown> }} Competition_Timesin1Inputs */

const en_competition_timesin1 = /** @type {(inputs: Competition_Timesin1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Times in ${i?.timezone}`)
};

const pt_competition_timesin1 = /** @type {(inputs: Competition_Timesin1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Horas em ${i?.timezone}`)
};

/**
* | output |
* | --- |
* | "Times in {timezone}" |
*
* @param {Competition_Timesin1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_timesin1 = /** @type {((inputs: Competition_Timesin1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Timesin1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_timesin1(inputs)
	return en_competition_timesin1(inputs)
});
export { competition_timesin1 as "competition.timesIn" }