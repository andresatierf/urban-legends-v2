/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, max: NonNullable<unknown> }} Entry_Evidencecount1Inputs */

const en_entry_evidencecount1 = /** @type {(inputs: Entry_Evidencecount1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} of ${i?.max} images`)
};

const pt_entry_evidencecount1 = /** @type {(inputs: Entry_Evidencecount1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} de ${i?.max} imagens`)
};

/**
* | output |
* | --- |
* | "{count} of {max} images" |
*
* @param {Entry_Evidencecount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_evidencecount1 = /** @type {((inputs: Entry_Evidencecount1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Evidencecount1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_evidencecount1(inputs)
	return en_entry_evidencecount1(inputs)
});
export { entry_evidencecount1 as "entry.evidenceCount" }