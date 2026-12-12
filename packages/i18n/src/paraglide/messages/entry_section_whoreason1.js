/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Section_Whoreason1Inputs */

const en_entry_section_whoreason1 = /** @type {(inputs: Entry_Section_Whoreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Group points need enough of the Team.`)
};

const pt_entry_section_whoreason1 = /** @type {(inputs: Entry_Section_Whoreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os pontos de grupo exigem parte suficiente da Equipa.`)
};

/**
* | output |
* | --- |
* | "Group points need enough of the Team." |
*
* @param {Entry_Section_Whoreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_section_whoreason1 = /** @type {((inputs?: Entry_Section_Whoreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Section_Whoreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_section_whoreason1(inputs)
	return en_entry_section_whoreason1(inputs)
});
export { entry_section_whoreason1 as "entry.section.whoReason" }