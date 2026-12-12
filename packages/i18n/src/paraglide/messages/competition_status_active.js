/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Status_ActiveInputs */

const en_competition_status_active = /** @type {(inputs: Competition_Status_ActiveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Active`)
};

const pt_competition_status_active = /** @type {(inputs: Competition_Status_ActiveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ativa`)
};

/**
* | output |
* | --- |
* | "Active" |
*
* @param {Competition_Status_ActiveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_status_active = /** @type {((inputs?: Competition_Status_ActiveInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Status_ActiveInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_status_active(inputs)
	return en_competition_status_active(inputs)
});
export { competition_status_active as "competition.status.active" }