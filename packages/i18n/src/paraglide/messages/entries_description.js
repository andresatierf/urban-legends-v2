/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_DescriptionInputs */

const en_entries_description = /** @type {(inputs: Entries_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Description (optional)`)
};

const pt_entries_description = /** @type {(inputs: Entries_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Descrição (opcional)`)
};

/**
* | output |
* | --- |
* | "Description (optional)" |
*
* @param {Entries_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_description = /** @type {((inputs?: Entries_DescriptionInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_DescriptionInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_description(inputs)
	return en_entries_description(inputs)
});
export { entries_description as "entries.description" }