/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Entries_Evidencerefused1Inputs */

const en_entries_evidencerefused1 = /** @type {(inputs: Entries_Evidencerefused1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} isn't a JPEG, PNG or WebP image of up to 10 MB.`)
};

const pt_entries_evidencerefused1 = /** @type {(inputs: Entries_Evidencerefused1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} não é uma imagem JPEG, PNG ou WebP até 10 MB.`)
};

/**
* | output |
* | --- |
* | "{name} isn't a JPEG, PNG or WebP image of up to 10 MB." |
*
* @param {Entries_Evidencerefused1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_evidencerefused1 = /** @type {((inputs: Entries_Evidencerefused1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Evidencerefused1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_evidencerefused1(inputs)
	return en_entries_evidencerefused1(inputs)
});
export { entries_evidencerefused1 as "entries.evidenceRefused" }