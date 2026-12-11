/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Youalwaystakepart3Inputs */

const en_entry_youalwaystakepart3 = /** @type {(inputs: Entry_Youalwaystakepart3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You recorded it, so you take part.`)
};

const pt_entry_youalwaystakepart3 = /** @type {(inputs: Entry_Youalwaystakepart3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Foste tu que a registaste, por isso participas.`)
};

/**
* | output |
* | --- |
* | "You recorded it, so you take part." |
*
* @param {Entry_Youalwaystakepart3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_youalwaystakepart3 = /** @type {((inputs?: Entry_Youalwaystakepart3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Youalwaystakepart3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_youalwaystakepart3(inputs)
	return en_entry_youalwaystakepart3(inputs)
});
export { entry_youalwaystakepart3 as "entry.youAlwaysTakePart" }