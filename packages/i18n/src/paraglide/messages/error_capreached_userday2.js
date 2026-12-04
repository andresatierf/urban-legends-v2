/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ member: NonNullable<unknown>, count: NonNullable<unknown>, entries: NonNullable<unknown>, date: NonNullable<unknown> }} Error_Capreached_Userday2Inputs */

const en_error_capreached_userday2 = /** @type {(inputs: Error_Capreached_Userday2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.member} already has ${i?.count} ${i?.entries} on ${i?.date} (limit: ${i?.count} per person per day).`)
};

const pt_error_capreached_userday2 = /** @type {(inputs: Error_Capreached_Userday2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.member} já tem ${i?.count} ${i?.entries} a ${i?.date} (limite: ${i?.count} por pessoa por dia).`)
};

/**
* | output |
* | --- |
* | "{member} already has {count} {entries} on {date} (limit: {count} per person per day)." |
*
* @param {Error_Capreached_Userday2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_capreached_userday2 = /** @type {((inputs: Error_Capreached_Userday2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Capreached_Userday2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_capreached_userday2(inputs)
	return en_error_capreached_userday2(inputs)
});
export { error_capreached_userday2 as "error.capReached.userDay" }