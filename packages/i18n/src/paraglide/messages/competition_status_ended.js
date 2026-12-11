/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Status_EndedInputs */

const en_competition_status_ended = /** @type {(inputs: Competition_Status_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ended`)
};

const pt_competition_status_ended = /** @type {(inputs: Competition_Status_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Terminada`)
};

/**
* | output |
* | --- |
* | "Ended" |
*
* @param {Competition_Status_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_status_ended = /** @type {((inputs?: Competition_Status_EndedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Status_EndedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_status_ended(inputs)
	return en_competition_status_ended(inputs)
});
export { competition_status_ended as "competition.status.ended" }