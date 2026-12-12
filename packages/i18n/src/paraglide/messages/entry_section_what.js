/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Section_WhatInputs */

const en_entry_section_what = /** @type {(inputs: Entry_Section_WhatInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What`)
};

const pt_entry_section_what = /** @type {(inputs: Entry_Section_WhatInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O quê`)
};

/**
* | output |
* | --- |
* | "What" |
*
* @param {Entry_Section_WhatInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_section_what = /** @type {((inputs?: Entry_Section_WhatInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Section_WhatInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_section_what(inputs)
	return en_entry_section_what(inputs)
});
export { entry_section_what as "entry.section.what" }