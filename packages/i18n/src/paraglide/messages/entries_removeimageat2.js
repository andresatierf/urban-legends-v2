/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown> }} Entries_Removeimageat2Inputs */

const en_entries_removeimageat2 = /** @type {(inputs: Entries_Removeimageat2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove image ${i?.index}`)
};

const pt_entries_removeimageat2 = /** @type {(inputs: Entries_Removeimageat2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remover imagem ${i?.index}`)
};

/**
* | output |
* | --- |
* | "Remove image {index}" |
*
* @param {Entries_Removeimageat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_removeimageat2 = /** @type {((inputs: Entries_Removeimageat2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Removeimageat2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_removeimageat2(inputs)
	return en_entries_removeimageat2(inputs)
});
export { entries_removeimageat2 as "entries.removeImageAt" }