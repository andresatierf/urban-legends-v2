/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown> }} Entry_Removeimageat2Inputs */

const en_entry_removeimageat2 = /** @type {(inputs: Entry_Removeimageat2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove image ${i?.index}`)
};

const pt_entry_removeimageat2 = /** @type {(inputs: Entry_Removeimageat2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remover imagem ${i?.index}`)
};

/**
* | output |
* | --- |
* | "Remove image {index}" |
*
* @param {Entry_Removeimageat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_removeimageat2 = /** @type {((inputs: Entry_Removeimageat2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Removeimageat2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_removeimageat2(inputs)
	return en_entry_removeimageat2(inputs)
});
export { entry_removeimageat2 as "entry.removeImageAt" }