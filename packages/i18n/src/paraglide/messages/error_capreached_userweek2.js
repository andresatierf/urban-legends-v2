/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ member: NonNullable<unknown>, count: NonNullable<unknown>, entries: NonNullable<unknown>, date: NonNullable<unknown> }} Error_Capreached_Userweek2Inputs */

const en_error_capreached_userweek2 = /** @type {(inputs: Error_Capreached_Userweek2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.member} already has ${i?.count} ${i?.entries} in the week of ${i?.date} (limit: ${i?.count} per person per week).`)
};

const pt_error_capreached_userweek2 = /** @type {(inputs: Error_Capreached_Userweek2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.member} já tem ${i?.count} ${i?.entries} na semana de ${i?.date} (limite: ${i?.count} por pessoa por semana).`)
};

/**
* | output |
* | --- |
* | "{member} already has {count} {entries} in the week of {date} (limit: {count} per person per week)." |
*
* @param {Error_Capreached_Userweek2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_capreached_userweek2 = /** @type {((inputs: Error_Capreached_Userweek2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Capreached_Userweek2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_capreached_userweek2(inputs)
	return en_error_capreached_userweek2(inputs)
});
export { error_capreached_userweek2 as "error.capReached.userWeek" }