/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, entries: NonNullable<unknown>, date: NonNullable<unknown> }} Error_Capreached_Teamday2Inputs */

const en_error_capreached_teamday2 = /** @type {(inputs: Error_Capreached_Teamday2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Your team already has ${i?.count} ${i?.entries} on ${i?.date} (limit: ${i?.count} per team per day).`)
};

const pt_error_capreached_teamday2 = /** @type {(inputs: Error_Capreached_Teamday2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A tua equipa já tem ${i?.count} ${i?.entries} a ${i?.date} (limite: ${i?.count} por equipa por dia).`)
};

/**
* | output |
* | --- |
* | "Your team already has {count} {entries} on {date} (limit: {count} per team per day)." |
*
* @param {Error_Capreached_Teamday2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_capreached_teamday2 = /** @type {((inputs: Error_Capreached_Teamday2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Capreached_Teamday2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_capreached_teamday2(inputs)
	return en_error_capreached_teamday2(inputs)
});
export { error_capreached_teamday2 as "error.capReached.teamDay" }