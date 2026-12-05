/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Addmemberspick2Inputs */

const en_entries_addmemberspick2 = /** @type {(inputs: Entries_Addmemberspick2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pick at least one Teammate.`)
};

const pt_entries_addmemberspick2 = /** @type {(inputs: Entries_Addmemberspick2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escolhe pelo menos um colega de equipa.`)
};

/**
* | output |
* | --- |
* | "Pick at least one Teammate." |
*
* @param {Entries_Addmemberspick2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_addmemberspick2 = /** @type {((inputs?: Entries_Addmemberspick2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Addmemberspick2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_addmemberspick2(inputs)
	return en_entries_addmemberspick2(inputs)
});
export { entries_addmemberspick2 as "entries.addMembersPick" }