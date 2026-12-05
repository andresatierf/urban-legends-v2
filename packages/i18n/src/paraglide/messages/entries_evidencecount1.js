/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, max: NonNullable<unknown> }} Entries_Evidencecount1Inputs */

const en_entries_evidencecount1 = /** @type {(inputs: Entries_Evidencecount1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} of ${i?.max} images`)
};

const pt_entries_evidencecount1 = /** @type {(inputs: Entries_Evidencecount1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} de ${i?.max} imagens`)
};

/**
* | output |
* | --- |
* | "{count} of {max} images" |
*
* @param {Entries_Evidencecount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_evidencecount1 = /** @type {((inputs: Entries_Evidencecount1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Evidencecount1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_evidencecount1(inputs)
	return en_entries_evidencecount1(inputs)
});
export { entries_evidencecount1 as "entries.evidenceCount" }