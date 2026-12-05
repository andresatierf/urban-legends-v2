/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Recordcomingsoon2Inputs */

const en_entries_recordcomingsoon2 = /** @type {(inputs: Entries_Recordcomingsoon2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recording entries on the phone is on its way.`)
};

const pt_entries_recordcomingsoon2 = /** @type {(inputs: Entries_Recordcomingsoon2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criar registos no telemóvel está a caminho.`)
};

/**
* | output |
* | --- |
* | "Recording entries on the phone is on its way." |
*
* @param {Entries_Recordcomingsoon2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_recordcomingsoon2 = /** @type {((inputs?: Entries_Recordcomingsoon2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Recordcomingsoon2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_recordcomingsoon2(inputs)
	return en_entries_recordcomingsoon2(inputs)
});
export { entries_recordcomingsoon2 as "entries.recordComingSoon" }