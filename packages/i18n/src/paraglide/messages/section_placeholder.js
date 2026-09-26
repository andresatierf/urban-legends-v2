/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_PlaceholderInputs */

const en_section_placeholder = /** @type {(inputs: Section_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This section is coming soon.`)
};

const pt_section_placeholder = /** @type {(inputs: Section_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta secção estará disponível em breve.`)
};

/**
* | output |
* | --- |
* | "This section is coming soon." |
*
* @param {Section_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_placeholder = /** @type {((inputs?: Section_PlaceholderInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_PlaceholderInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_placeholder(inputs)
	return en_section_placeholder(inputs)
});
export { section_placeholder as "section.placeholder" }