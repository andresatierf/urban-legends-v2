/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ length: NonNullable<unknown>, max: NonNullable<unknown> }} Field_CounterInputs */

const en_field_counter = /** @type {(inputs: Field_CounterInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.length} of ${i?.max}`)
};

const pt_field_counter = /** @type {(inputs: Field_CounterInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.length} de ${i?.max}`)
};

/**
* | output |
* | --- |
* | "{length} of {max}" |
*
* @param {Field_CounterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const field_counter = /** @type {((inputs: Field_CounterInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Field_CounterInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_field_counter(inputs)
	return en_field_counter(inputs)
});
export { field_counter as "field.counter" }