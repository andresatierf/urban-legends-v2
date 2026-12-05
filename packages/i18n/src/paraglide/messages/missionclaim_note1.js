/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Note1Inputs */

const en_missionclaim_note1 = /** @type {(inputs: Missionclaim_Note1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Note (optional)`)
};

const pt_missionclaim_note1 = /** @type {(inputs: Missionclaim_Note1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nota (opcional)`)
};

/**
* | output |
* | --- |
* | "Note (optional)" |
*
* @param {Missionclaim_Note1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_note1 = /** @type {((inputs?: Missionclaim_Note1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Note1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_note1(inputs)
	return en_missionclaim_note1(inputs)
});
export { missionclaim_note1 as "missionClaim.note" }